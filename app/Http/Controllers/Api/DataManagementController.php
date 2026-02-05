<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\DataManagementService;
use App\Handlers\Data\UserHandler;
use App\Handlers\Data\JobHandler;
use App\Handlers\Data\PropertyHandler;
use App\Handlers\Data\ApplicationHandler;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;
use Illuminate\Support\Facades\DB;
use Exception;

class DataManagementController extends Controller
{
    protected DataManagementService $service;

    public function __construct(DataManagementService $service)
    {
        $this->service = $service;

        // Register Handlers manually
        $this->service->registerHandler('users', new UserHandler());
        $this->service->registerHandler('jobs', new JobHandler());
        $this->service->registerHandler('properties', new PropertyHandler());
        $this->service->registerHandler('applications', new ApplicationHandler());
    }

    /**
     * Get all available data modules.
     */
    public function index()
    {
        return response()->json([
            'modules' => $this->service->getModules()
        ]);
    }

    /**
     * Export module data to CSV.
     */
    public function export($module)
    {
        try {
            $handler = $this->service->getHandler($module);
            $headers = $handler->getHeaders();
            
            // Map module to Model (this could also be inside the handler)
            $query = $this->getQueryForModule($module);
            $data = $query->get();
            
            $rows = $handler->export($data);

            $callback = function() use ($headers, $rows) {
                $file = fopen('php://output', 'w');
                
                // Add UTF-8 BOM for Excel compatibility
                fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));
                
                fputcsv($file, array_values($headers));

                foreach ($rows as $row) {
                    fputcsv($file, array_values($row));
                }

                fclose($file);
            };

            return Response::stream($callback, 200, [
                "Content-type" => "text/csv",
                "Content-Disposition" => "attachment; filename={$module}_export_" . date('Y-m-d') . ".csv",
                "Pragma" => "no-cache",
                "Cache-Control" => "must-revalidate, post-check=0, pre-check=0",
                "Expires" => "0"
            ]);

        } catch (Exception $e) {
            return response()->json(['error' => $e->getMessage()], 404);
        }
    }

    /**
     * Import data from CSV.
     */
    public function import(Request $request, $module)
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt',
            'dry_run' => 'boolean'
        ]);

        $isDryRun = filter_var($request->input('dry_run'), FILTER_VALIDATE_BOOLEAN);

        try {
            $handler = $this->service->getHandler($module);
            $path = $request->file('file')->getRealPath();
            $file = fopen($path, 'r');

            // Skip BOM if present
            $bom = fread($file, 3);
            if ($bom !== "\xEF\xBB\xBF") {
                rewind($file);
            }

            $headers = fgetcsv($file);
            if (!$headers) {
                return response()->json(['error' => 'Empty CSV file.'], 422);
            }

            $expectedHeaders = array_values($handler->getHeaders());

            // Simple header validation (allow some flexibility)
            if (count(array_intersect($headers, $expectedHeaders)) < count($expectedHeaders) * 0.7) {
                fclose($file);
                return response()->json(['error' => 'Invalid CSV headers. Please use the template.'], 422);
            }

            // Map CSV headers to internal keys
            $headerMap = array_flip($handler->getHeaders());
            
            DB::beginTransaction();
            
            $successCount = 0;
            $failureCount = 0;
            $errors = [];
            $rowNum = 1; // Header is row 1

            while (($rowValues = fgetcsv($file)) !== false) {
                $rowNum++;
                $data = [];
                foreach ($headers as $index => $label) {
                    if (isset($headerMap[$label]) && isset($rowValues[$index])) {
                        $data[$headerMap[$label]] = $rowValues[$index];
                    }
                }
                
                if (empty(array_filter($data))) continue;

                // Validation
                $rowErrors = $handler->validate($data);
                
                if ($rowErrors) {
                    $failureCount++;
                    $errors[] = [
                        'row' => $rowNum,
                        'message' => implode(', ', $rowErrors),
                        'data' => $data
                    ];
                    continue;
                }

                try {
                    $handler->import($data);
                    $successCount++;
                } catch (Exception $e) {
                    $failureCount++;
                    $errors[] = [
                        'row' => $rowNum,
                        'message' => $e->getMessage(),
                        'data' => $data
                    ];
                }
            }

            if ($isDryRun) {
                DB::rollBack();
                $message = "Validation complete (Dry Run). Items checked: " . ($successCount + $failureCount);
            } else {
                DB::commit();
                $message = "Import processing complete.";
            }
            
            fclose($file);

            return response()->json([
                'success' => true,
                'message' => $message,
                'summary' => [
                    'success_count' => $successCount,
                    'failure_count' => $failureCount,
                    'total_count' => $successCount + $failureCount,
                    'is_dry_run' => $isDryRun
                ],
                'errors' => $errors
            ]);

        } catch (Exception $e) {
            DB::rollBack();
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Helper to get query for a module.
     * In a more advanced design, the handler should provide the base query.
     */
    protected function getQueryForModule($module)
    {
        switch ($module) {
            case 'users':
                return \App\Models\User::with('profile');
            case 'jobs':
                return \App\Models\JobListing::with(['category', 'industry', 'workMode']);
            case 'properties':
                return \App\Models\Property::query();
            case 'applications':
                return \App\Models\JobApplication::with(['user', 'job']);
            default:
                throw new Exception("Query not defined for module '{$module}'.");
        }
    }
}
