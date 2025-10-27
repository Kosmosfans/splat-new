/**
 * Demo module - simple placeholder module for basic functionality
 */

import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import { CreateGround } from "@babylonjs/core/Meshes/Builders/groundBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";
import { BaseModule } from "../BaseModule";
import type { IResourceInfo } from "../interfaces";

export class DemoModule extends BaseModule {
    public readonly id = "base";
    public readonly name = "Demo Module";
    
    private sphere: Mesh | null = null;
    private ground: Mesh | null = null;
    private animationTime = 0;

    protected async onInitialize(): Promise<void> {
        // Create a simple sphere
        this.sphere = CreateSphere("demoSphere", { diameter: 2 }, this.scene);
        this.sphere.position.y = 1;
        
        // Create ground
        this.ground = CreateGround("demoGround", { width: 10, height: 10 }, this.scene);
        
        // Create materials
        const sphereMaterial = new StandardMaterial("sphereMaterial", this.scene);
        sphereMaterial.diffuseColor = new Color3(0.4, 0.7, 1.0);
        sphereMaterial.specularColor = new Color3(0.2, 0.2, 0.2);
        this.sphere.material = sphereMaterial;
        
        const groundMaterial = new StandardMaterial("groundMaterial", this.scene);
        groundMaterial.diffuseColor = new Color3(0.5, 0.8, 0.5);
        this.ground.material = groundMaterial;
        
        console.log("🎯 Demo scene created - sphere and ground");
    }

    protected onModuleActivate(): void {
        if (this.sphere) this.sphere.setEnabled(true);
        if (this.ground) this.ground.setEnabled(true);
    }

    protected onModuleDeactivate(): void {
        if (this.sphere) this.sphere.setEnabled(false);
        if (this.ground) this.ground.setEnabled(false);
    }

    protected onUpdate(deltaTime: number): void {
        if (!this.sphere) return;
        
        // Simple animation - sphere bobbing up and down
        this.animationTime += deltaTime;
        this.sphere.position.y = 1 + Math.sin(this.animationTime * 2) * 0.3;
        this.sphere.rotation.y += deltaTime;
    }

    public getRequiredResources(): IResourceInfo[] {
        return []; // No external resources needed for demo
    }

    protected onDispose(): void {
        this.sphere?.dispose();
        this.ground?.dispose();
        this.sphere = null;
        this.ground = null;
    }
}