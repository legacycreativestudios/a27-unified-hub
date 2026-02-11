<?php

namespace App\Contracts;

use Illuminate\Support\Collection;

interface DataHandlerInterface
{
    /**
     * Get the display name of the module.
     */
    public function getName(): string;

    /**
     * Get the description of the module.
     */
    public function getDescription(): string;

    /**
     * Get the CSV headers for the module.
     * Format: ['csv_column' => 'description']
     */
    public function getHeaders(): array;

    public function validate(array $row): ?array;

    /**
     * Prepare data for export.
     *
     * @param Collection $data
     * @return array
     */
    public function export(Collection $data): array;

    /**
     * @param array $row
     * @param bool $isDryRun
     * @return void
     */
    public function import(array $row, bool $isDryRun = false): void;
}
