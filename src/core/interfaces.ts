/**
 * Core interfaces for the modular architecture migration from Three.js to Babylon.js
 * Based on the legacy combined_legacy_code.txt patterns
 */

import type { Scene } from "@babylonjs/core/scene";
import type { WebGPUEngine } from "@babylonjs/core";

/**
 * Base interface for objects that can be updated each frame
 */
export interface IUpdatable {
    /**
     * Called every frame to update the object
     * @param deltaTime Time elapsed since last frame in seconds
     */
    update(deltaTime: number): void;
}

/**
 * Base interface for objects that can be disposed/cleaned up
 */
export interface IDisposable {
    /**
     * Clean up resources when no longer needed
     */
    dispose(): void;
}

/**
 * Information about a loadable resource (splat files, GLTF models, etc.)
 */
export interface IResourceInfo {
    /** Unique identifier for this resource */
    id: string;
    /** File path or URL to the resource */
    path: string;
    /** Type of resource (splat, gltf, texture, etc.) */
    type: 'splat' | 'gltf' | 'texture' | 'audio' | 'shader';
    /** Human-readable name */
    name: string;
    /** Optional metadata specific to resource type */
    metadata?: Record<string, any>;
}

/**
 * Core module interface - all modules implement this
 */
export interface IModule extends IUpdatable, IDisposable {
    /** Unique module identifier */
    readonly id: string;
    /** Human-readable module name */
    readonly name: string;
    /** Whether this module is currently active */
    enabled: boolean;
    
    /**
     * Initialize the module with scene and engine
     * @param scene The Babylon.js scene
     * @param engine The WebGPU engine
     */
    initialize(scene: Scene, engine: WebGPUEngine): Promise<void>;
    
    /**
     * Called when module is activated
     */
    onActivate(): void;
    
    /**
     * Called when module is deactivated
     */
    onDeactivate(): void;
    
    /**
     * Get list of resources this module depends on
     */
    getRequiredResources(): IResourceInfo[];
}

/**
 * Scenario configuration for different demo modes
 */
export interface IScenario {
    /** Unique scenario identifier */
    id: string;
    /** Display name for UI */
    name: string;
    /** Description of what this scenario demonstrates */
    description: string;
    /** List of module IDs to activate for this scenario */
    activeModules: string[];
    /** Camera preset for this scenario */
    cameraPosition?: { alpha: number; beta: number; radius: number; target?: [number, number, number] };
    /** Environment settings */
    environment?: {
        lighting?: 'day' | 'night' | 'dramatic';
        fogDensity?: number;
        backgroundColor?: [number, number, number, number];
    };
}

/**
 * World configuration - defines the complete application state
 */
export interface IWorldConfig {
    /** Available scenarios */
    scenarios: IScenario[];
    /** Default scenario to load */
    defaultScenario: string;
    /** Global resource definitions */
    resources: IResourceInfo[];
    /** Application settings */
    settings: {
        enableInspector: boolean;
        showDebugInfo: boolean;
        targetFPS: number;
    };
}

/**
 * Camera preset for easy positioning
 */
export interface ICameraPreset {
    name: string;
    alpha: number;    // Horizontal rotation
    beta: number;     // Vertical rotation  
    radius: number;   // Distance from target
    target: Vector3Like;
}

/**
 * Vector3-like object (compatible with Babylon.js Vector3)
 */
export interface Vector3Like {
    x: number;
    y: number;
    z: number;
}

/**
 * Event system for module communication
 */
export interface IWorldEvent {
    type: string;
    data?: any;
    timestamp: number;
}

/**
 * Event handler function signature
 */
export type EventHandler = (event: IWorldEvent) => void;

/**
 * Event emitter interface for world communication
 */
export interface IEventEmitter {
    /**
     * Subscribe to an event type
     */
    on(eventType: string, handler: EventHandler): void;
    
    /**
     * Unsubscribe from an event type
     */
    off(eventType: string, handler: EventHandler): void;
    
    /**
     * Emit an event to all subscribers
     */
    emit(eventType: string, data?: any): void;
}