/**
 * World manager - coordinates modules, resources, and scenarios
 * This is the main orchestrator class for the migrated application
 */

import type { Scene } from "@babylonjs/core/scene";
import type { WebGPUEngine } from "@babylonjs/core";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { 
    IModule, 
    IWorldConfig, 
    IScenario, 
    IUpdatable, 
    IDisposable, 
    IEventEmitter, 
    IWorldEvent, 
    EventHandler 
} from "./interfaces";
import { DemoModule } from "./modules/DemoModule";

export class World implements IUpdatable, IDisposable, IEventEmitter {
    private readonly scene: Scene;
    private readonly engine: WebGPUEngine;
    private readonly config: IWorldConfig;
    
    // Module management
    private modules = new Map<string, IModule>();
    private activeModules = new Set<string>();
    
    // Scenario management
    private currentScenario: IScenario | null = null;
    
    // Event system
    private eventHandlers = new Map<string, EventHandler[]>();
    
    // Timing
    private lastFrameTime = 0;
    private isInitialized = false;

    constructor(scene: Scene, engine: WebGPUEngine, config: IWorldConfig) {
        this.scene = scene;
        this.engine = engine;
        this.config = config;
        
        console.log("🌍 World manager created");
        console.log(`📋 Config loaded: ${config.scenarios.length} scenarios, ${config.resources.length} resources`);
    }

    /**
     * Initialize the world - register modules and load default scenario
     */
    public async initialize(): Promise<void> {
        console.log("🚀 Initializing World...");
        
        try {
            // Register all modules (we'll implement this as we create modules)
            await this.registerModules();
            
            // Load default scenario
            const defaultScenario = this.config.scenarios.find(s => s.id === this.config.defaultScenario);
            if (defaultScenario) {
                await this.loadScenario(defaultScenario.id);
            }
            
            this.isInitialized = true;
            this.emit('world:initialized');
            console.log("✅ World initialized successfully");
            
        } catch (error) {
            console.error("❌ Failed to initialize World:", error);
            throw error;
        }
    }

    /**
     * Register all available modules
     */
    private async registerModules(): Promise<void> {
        console.log("📦 Registering modules...");
        
        // Register demo module
        this.modules.set('base', new DemoModule());
        
        // TODO: As we create more modules, we'll register them here
        // this.modules.set('drone', new DroneModule());
        // this.modules.set('scan', new ScanModule());
        // this.modules.set('terrain', new TerrainModule());
        
        // Initialize all registered modules
        for (const [id, module] of this.modules) {
            try {
                await module.initialize(this.scene, this.engine);
                console.log(`✅ Module '${id}' initialized`);
            } catch (error) {
                console.error(`❌ Failed to initialize module '${id}':`, error);
            }
        }
    }

    /**
     * Load and activate a scenario
     */
    public async loadScenario(scenarioId: string): Promise<void> {
        const scenario = this.config.scenarios.find(s => s.id === scenarioId);
        if (!scenario) {
            throw new Error(`Scenario '${scenarioId}' not found`);
        }

        console.log(`🎬 Loading scenario: ${scenario.name}`);
        
        // Deactivate current modules
        if (this.currentScenario) {
            await this.deactivateScenario();
        }

        // Activate modules for this scenario
        for (const moduleId of scenario.activeModules) {
            const module = this.modules.get(moduleId);
            if (module) {
                module.enabled = true;
                module.onActivate();
                this.activeModules.add(moduleId);
                console.log(`🔧 Activated module: ${moduleId}`);
            } else {
                console.warn(`⚠️ Module '${moduleId}' not found for scenario '${scenarioId}'`);
            }
        }

        // Apply camera preset if specified
        if (scenario.cameraPosition) {
            this.applyCameraPreset(scenario.cameraPosition);
        }

        // Apply environment settings
        if (scenario.environment) {
            this.applyEnvironmentSettings(scenario.environment);
        }

        this.currentScenario = scenario;
        this.emit('scenario:loaded', { scenario });
        console.log(`✅ Scenario '${scenario.name}' loaded successfully`);
    }

    /**
     * Deactivate current scenario
     */
    private async deactivateScenario(): Promise<void> {
        if (!this.currentScenario) return;

        console.log(`🔄 Deactivating scenario: ${this.currentScenario.name}`);

        for (const moduleId of this.activeModules) {
            const module = this.modules.get(moduleId);
            if (module) {
                module.enabled = false;
                module.onDeactivate();
            }
        }

        this.activeModules.clear();
        this.emit('scenario:deactivated', { scenario: this.currentScenario });
    }

    /**
     * Apply camera preset from scenario
     */
    private applyCameraPreset(preset: { alpha: number; beta: number; radius: number; target?: [number, number, number] }): void {
        // Find ArcRotateCamera in scene
        const camera = this.scene.cameras.find(c => c.getClassName() === "ArcRotateCamera") as any;
        if (camera) {
            camera.alpha = preset.alpha;
            camera.beta = preset.beta;
            camera.radius = preset.radius;
            
            if (preset.target) {
                const targetVector = new Vector3(preset.target[0], preset.target[1], preset.target[2]);
                camera.setTarget(targetVector);
            }
            
            console.log(`📷 Applied camera preset: α=${preset.alpha}, β=${preset.beta}, r=${preset.radius}`);
        }
    }

    /**
     * Apply environment settings from scenario
     */
    private applyEnvironmentSettings(env: any): void {
        if (env.backgroundColor) {
            const [r, g, b, a] = env.backgroundColor;
            this.scene.clearColor.set(r, g, b, a);
        }
        
        // TODO: Implement lighting and fog settings
        console.log("🌅 Applied environment settings:", env);
    }

    /**
     * Update all active modules each frame
     */
    public update(): void {
        if (!this.isInitialized) return;

        const currentTime = performance.now();
        const deltaTime = this.lastFrameTime > 0 ? (currentTime - this.lastFrameTime) / 1000 : 0;
        this.lastFrameTime = currentTime;

        // Update all active modules
        for (const moduleId of this.activeModules) {
            const module = this.modules.get(moduleId);
            if (module && module.enabled) {
                try {
                    module.update(deltaTime);
                } catch (error) {
                    console.error(`❌ Error updating module '${moduleId}':`, error);
                }
            }
        }

        // Emit frame update event
        this.emit('world:update', { deltaTime });
    }

    /**
     * Get current scenario
     */
    public getCurrentScenario(): IScenario | null {
        return this.currentScenario;
    }

    /**
     * Get all available scenarios
     */
    public getAvailableScenarios(): IScenario[] {
        return this.config.scenarios;
    }

    /**
     * Get module by ID
     */
    public getModule<T extends IModule = IModule>(moduleId: string): T | null {
        return (this.modules.get(moduleId) as T) || null;
    }

    /**
     * Check if module is active
     */
    public isModuleActive(moduleId: string): boolean {
        return this.activeModules.has(moduleId);
    }

    // Event system implementation
    public on(eventType: string, handler: EventHandler): void {
        if (!this.eventHandlers.has(eventType)) {
            this.eventHandlers.set(eventType, []);
        }
        this.eventHandlers.get(eventType)!.push(handler);
    }

    public off(eventType: string, handler: EventHandler): void {
        const handlers = this.eventHandlers.get(eventType);
        if (handlers) {
            const index = handlers.indexOf(handler);
            if (index > -1) {
                handlers.splice(index, 1);
            }
        }
    }

    public emit(eventType: string, data?: any): void {
        const handlers = this.eventHandlers.get(eventType);
        if (handlers) {
            const event: IWorldEvent = {
                type: eventType,
                data,
                timestamp: performance.now()
            };
            
            for (const handler of handlers) {
                try {
                    handler(event);
                } catch (error) {
                    console.error(`❌ Error in event handler for '${eventType}':`, error);
                }
            }
        }
    }

    /**
     * Clean up resources
     */
    public dispose(): void {
        console.log("🧹 Disposing World...");
        
        // Dispose all modules
        for (const module of this.modules.values()) {
            module.dispose();
        }
        
        this.modules.clear();
        this.activeModules.clear();
        this.eventHandlers.clear();
        this.currentScenario = null;
        
        console.log("✅ World disposed");
    }
}