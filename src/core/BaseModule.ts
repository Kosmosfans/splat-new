/**
 * Base module implementation - provides common functionality for all modules
 */

import type { Scene } from "@babylonjs/core/scene";
import type { WebGPUEngine } from "@babylonjs/core";
import type { IModule, IResourceInfo } from "./interfaces";

export abstract class BaseModule implements IModule {
    public abstract readonly id: string;
    public abstract readonly name: string;
    public enabled = false;
    
    protected scene!: Scene;
    protected engine!: WebGPUEngine;
    protected initialized = false;

    /**
     * Initialize the module with scene and engine
     */
    public async initialize(scene: Scene, engine: WebGPUEngine): Promise<void> {
        this.scene = scene;
        this.engine = engine;
        
        console.log(`🔧 Initializing module: ${this.name}`);
        
        try {
            await this.onInitialize();
            this.initialized = true;
            console.log(`✅ Module '${this.name}' initialized successfully`);
        } catch (error) {
            console.error(`❌ Failed to initialize module '${this.name}':`, error);
            throw error;
        }
    }

    /**
     * Override this in derived classes for custom initialization
     */
    protected async onInitialize(): Promise<void> {
        // Override in derived classes
    }

    /**
     * Called when module is activated
     */
    public onActivate(): void {
        if (!this.initialized) {
            console.warn(`⚠️ Module '${this.name}' activated before initialization`);
            return;
        }
        
        console.log(`🟢 Activated module: ${this.name}`);
        this.onModuleActivate();
    }

    /**
     * Called when module is deactivated
     */
    public onDeactivate(): void {
        console.log(`🔴 Deactivated module: ${this.name}`);
        this.onModuleDeactivate();
    }

    /**
     * Override this for custom activation logic
     */
    protected onModuleActivate(): void {
        // Override in derived classes
    }

    /**
     * Override this for custom deactivation logic
     */
    protected onModuleDeactivate(): void {
        // Override in derived classes
    }

    /**
     * Update called every frame - override in derived classes
     */
    public update(deltaTime: number): void {
        if (!this.enabled || !this.initialized) return;
        this.onUpdate(deltaTime);
    }

    /**
     * Override this for custom update logic
     */
    protected onUpdate(deltaTime: number): void {
        // Override in derived classes
    }

    /**
     * Get required resources - override in derived classes
     */
    public getRequiredResources(): IResourceInfo[] {
        return [];
    }

    /**
     * Dispose resources - override in derived classes for cleanup
     */
    public dispose(): void {
        console.log(`🧹 Disposing module: ${this.name}`);
        this.onDispose();
        this.initialized = false;
        this.enabled = false;
    }

    /**
     * Override this for custom disposal logic
     */
    protected onDispose(): void {
        // Override in derived classes
    }

    /**
     * Utility method to check if module is ready for operations
     */
    protected get isReady(): boolean {
        return this.initialized && this.enabled;
    }
}