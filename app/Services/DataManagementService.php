<?php

namespace App\Services;

use App\Contracts\DataHandlerInterface;
use Exception;

class DataManagementService
{
    protected array $handlers = [];

    /**
     * Register a data handler for a specific module.
     */
    public function registerHandler(string $module, DataHandlerInterface $handler): void
    {
        $this->handlers[$module] = $handler;
    }

    /**
     * Get all registered modules and their metadata.
     */
    public function getModules(): array
    {
        $modules = [];
        foreach ($this->handlers as $key => $handler) {
            $modules[] = [
                'id' => $key,
                'name' => $handler->getName(),
                'description' => $handler->getDescription(),
                'headers' => $handler->getHeaders(),
            ];
        }

        return $modules;
    }

    /**
     * Get a specific handler by module ID.
     */
    public function getHandler(string $module): DataHandlerInterface
    {
        if (! isset($this->handlers[$module])) {
            throw new Exception("Data handler for module '{$module}' not found.");
        }

        return $this->handlers[$module];
    }
}
