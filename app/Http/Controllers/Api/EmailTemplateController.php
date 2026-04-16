<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmailTemplate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EmailTemplateController extends Controller
{
    /**
     * Get all templates
     */
    public function index(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        return response()->json(['templates' => EmailTemplate::all()]);
    }

    /**
     * Get single template
     */
    public function show(Request $request, $id): JsonResponse
    {
        $this->authorizeAdmin($request);
        $template = EmailTemplate::find($id);

        if (! $template) {
            return response()->json(['message' => 'Template not found'], 404);
        }

        return response()->json(['template' => $template]);
    }

    /**
     * Update template
     */
    public function update(Request $request, $id): JsonResponse
    {
        $this->authorizeAdmin($request);
        $template = EmailTemplate::find($id);

        if (! $template) {
            return response()->json(['message' => 'Template not found'], 404);
        }

        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'body_html' => 'required|string',
        ]);

        $template->update($validated);

        return response()->json([
            'message' => 'Template updated successfully',
            'template' => $template,
        ]);
    }

    /**
     * Reset template to default (optional future feature, for now just returns current)
     */
    public function reset(Request $request, $id): JsonResponse
    {
        $this->authorizeAdmin($request);

        return response()->json(['message' => 'Reset functionality not implemented yet'], 501);
    }

    protected function authorizeAdmin(Request $request)
    {
        $user = $request->user();
        if (! $user || ! $user->isAdmin()) {
            abort(403, 'Unauthorized. Admin access required.');
        }
    }
}
