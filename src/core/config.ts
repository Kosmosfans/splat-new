/**
 * World configuration for the migrated Babylon.js application
 * Defines scenarios, resources, and settings
 */

import type { IWorldConfig } from "./interfaces";

export const worldConfig: IWorldConfig = {
    scenarios: [
        {
            id: "demo",
            name: "Demo Scene", 
            description: "Basic demo with placeholder modules",
            activeModules: ["base"],
            cameraPosition: {
                alpha: 0,
                beta: Math.PI / 3,
                radius: 8,
                target: [0, 0, 0]
            },
            environment: {
                lighting: "day",
                backgroundColor: [0.2, 0.2, 0.2, 1]
            }
        },
        {
            id: "drones",
            name: "Drone Visualization",
            description: "Animated drones with custom shaders and hovering effects",
            activeModules: ["base", "drone"],
            cameraPosition: {
                alpha: Math.PI / 4,
                beta: Math.PI / 4,
                radius: 12,
                target: [0, 2, 0]
            },
            environment: {
                lighting: "dramatic",
                backgroundColor: [0.1, 0.1, 0.2, 1]
            }
        },
        {
            id: "splat",
            name: "3D Gaussian Splats",
            description: "Display and interact with 3D Gaussian Splat point clouds", 
            activeModules: ["base", "splat"],
            cameraPosition: {
                alpha: 0,
                beta: Math.PI / 6,
                radius: 5,
                target: [0, 0, 0]
            },
            environment: {
                lighting: "day",
                backgroundColor: [0.0, 0.0, 0.0, 1]
            }
        },
        {
            id: "scan",
            name: "Terrain Scanning",
            description: "Interactive terrain with scanning effects and spotlight visualization",
            activeModules: ["base", "terrain", "scan"],
            cameraPosition: {
                alpha: Math.PI / 6,
                beta: Math.PI / 3,
                radius: 15,
                target: [0, 0, 0]
            },
            environment: {
                lighting: "night",
                backgroundColor: [0.05, 0.05, 0.1, 1]
            }
        }
    ],
    
    defaultScenario: "demo",
    
    resources: [
        {
            id: "sample_splat",
            path: "/assets/splats/sample.splat",
            type: "splat",
            name: "Sample Gaussian Splat",
            metadata: {
                pointCount: 50000,
                boundingBox: { min: [-2, -2, -2], max: [2, 2, 2] }
            }
        },
        {
            id: "drone_model",
            path: "/assets/models/drone.gltf",
            type: "gltf", 
            name: "Drone 3D Model",
            metadata: {
                animations: ["idle", "hover", "spin"],
                scale: 0.1
            }
        },
        {
            id: "terrain_heightmap",
            path: "/assets/textures/terrain_height.png",
            type: "texture",
            name: "Terrain Height Map",
            metadata: {
                resolution: [512, 512],
                heightScale: 10
            }
        }
    ],
    
    settings: {
        enableInspector: true,
        showDebugInfo: false,
        targetFPS: 60
    }
};