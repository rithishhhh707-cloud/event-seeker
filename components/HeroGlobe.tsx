"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export function HeroGlobe() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Determine mobile status
    const isMobile = window.innerWidth < 768;

    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let renderer: THREE.WebGLRenderer;
    let reqId: number | null = null;
    let isVisible = true;
    let isTabActive = true;

    // Track mouse on hero element
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const disposables: (THREE.BufferGeometry | THREE.Material)[] = [];

    try {
      const width = container.clientWidth || 600;
      const height = container.clientHeight || 500;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
      camera.position.set(0, 0, 18);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.pointerEvents = "none";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";

      container.appendChild(renderer.domElement);

      // Lights: white ambient plus soft violet directional
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0x6c3cf0, 1.2);
      dirLight.position.set(8, 10, 8);
      scene.add(dirLight);

      // Core Group
      const coreGroup = new THREE.Group();
      scene.add(coreGroup);

      // Wireframe icosahedron cage (#6C3CF0, opacity 0.18, NO solid dark core)
      const cageGeo = new THREE.IcosahedronGeometry(4.8, isMobile ? 2 : 3);
      disposables.push(cageGeo);
      const cageMat = new THREE.MeshBasicMaterial({
        color: 0x6c3cf0,
        wireframe: true,
        transparent: true,
        opacity: 0.18,
      });
      disposables.push(cageMat);
      const cageMesh = new THREE.Mesh(cageGeo, cageMat);
      coreGroup.add(cageMesh);

      // Rings: #6C3CF0 (opacity 0.30) & #F43F5E (opacity 0.22)
      const ringGeo1 = new THREE.TorusGeometry(6.4, 0.04, 16, 80);
      disposables.push(ringGeo1);
      const ringMat1 = new THREE.MeshBasicMaterial({
        color: 0x6c3cf0,
        transparent: true,
        opacity: 0.3,
      });
      disposables.push(ringMat1);
      const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
      ring1.rotation.x = Math.PI * 0.35;
      scene.add(ring1);

      const ringGeo2 = new THREE.TorusGeometry(7.2, 0.035, 16, 80);
      disposables.push(ringGeo2);
      const ringMat2 = new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.22,
      });
      disposables.push(ringMat2);
      const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
      ring2.rotation.x = -Math.PI * 0.28;
      ring2.rotation.y = Math.PI * 0.2;
      scene.add(ring2);

      // 4 Orbiting shapes in soft solid colors:
      // violet #6C3CF0, amber #F59E0B, emerald #10B981, rose #F43F5E
      const floatingObjects: {
        mesh: THREE.Mesh;
        radius: number;
        speed: number;
        angle: number;
        yOffset: number;
        rotSpeed: number;
      }[] = [];

      // 1. Octahedron (Violet #6C3CF0)
      const octGeo = new THREE.OctahedronGeometry(0.85, 0);
      disposables.push(octGeo);
      const octMat = new THREE.MeshStandardMaterial({
        color: 0x6c3cf0,
        roughness: 0.4,
        opacity: 0.9,
        transparent: true,
      });
      disposables.push(octMat);
      const node1 = new THREE.Mesh(octGeo, octMat);
      scene.add(node1);
      floatingObjects.push({
        mesh: node1,
        radius: 6.8,
        speed: 0.012,
        angle: 0,
        yOffset: 1.0,
        rotSpeed: 0.018,
      });

      // 2. Icosahedron (Amber #F59E0B)
      const icoGeo = new THREE.IcosahedronGeometry(0.75, 0);
      disposables.push(icoGeo);
      const icoMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.4,
        opacity: 0.9,
        transparent: true,
      });
      disposables.push(icoMat);
      const node2 = new THREE.Mesh(icoGeo, icoMat);
      scene.add(node2);
      floatingObjects.push({
        mesh: node2,
        radius: 6.5,
        speed: -0.01,
        angle: 2.0,
        yOffset: -1.4,
        rotSpeed: 0.015,
      });

      // 3. Torus (Emerald #10B981)
      const torusGeo = new THREE.TorusGeometry(0.6, 0.2, 16, 28);
      disposables.push(torusGeo);
      const torusMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        roughness: 0.4,
        opacity: 0.9,
        transparent: true,
      });
      disposables.push(torusMat);
      const node3 = new THREE.Mesh(torusGeo, torusMat);
      scene.add(node3);
      floatingObjects.push({
        mesh: node3,
        radius: 7.4,
        speed: 0.014,
        angle: 3.8,
        yOffset: 0.4,
        rotSpeed: 0.02,
      });

      // 4. Box (Rose #F43F5E)
      const boxGeo = new THREE.BoxGeometry(0.8, 0.8, 0.8);
      disposables.push(boxGeo);
      const boxMat = new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        roughness: 0.4,
        opacity: 0.9,
        transparent: true,
      });
      disposables.push(boxMat);
      const node4 = new THREE.Mesh(boxGeo, boxMat);
      scene.add(node4);
      floatingObjects.push({
        mesh: node4,
        radius: 6.0,
        speed: -0.015,
        angle: 1.0,
        yOffset: 2.0,
        rotSpeed: 0.016,
      });

      // Particle swarm: #6C3CF0, size 0.12, opacity 0.35, NormalBlending
      const particlesCount = isMobile ? 100 : 220;
      const positions = new Float32Array(particlesCount * 3);
      for (let i = 0; i < particlesCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        const r = 5.0 + Math.random() * 4.2;
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
      }
      const particleGeo = new THREE.BufferGeometry();
      disposables.push(particleGeo);
      particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      const particleMat = new THREE.PointsMaterial({
        color: 0x6c3cf0,
        size: 0.12,
        transparent: true,
        opacity: 0.35,
        blending: THREE.NormalBlending,
      });
      disposables.push(particleMat);
      const particleSystem = new THREE.Points(particleGeo, particleMat);
      scene.add(particleSystem);

      // Mouse Move Handler on parent hero section
      const heroSection = container.closest("section") || container;
      const onMouseMove = (e: MouseEvent) => {
        const rect = heroSection.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        targetX = (x / rect.width) * 1.5;
        targetY = (y / rect.height) * 1.5;
      };
      heroSection.addEventListener("mousemove", onMouseMove as EventListener);

      // Render static frame if prefers-reduced-motion
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
        return () => {
          heroSection.removeEventListener("mousemove", onMouseMove as EventListener);
          renderer.dispose();
          disposables.forEach((d) => d.dispose());
        };
      }

      // Animation Loop
      const clock = new THREE.Clock();

      const animate = () => {
        if (!isVisible || !isTabActive) {
          reqId = null;
          return;
        }

        reqId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();

        // Smooth mouse rotation interpolation
        mouseX += (targetX - mouseX) * 0.05;
        mouseY += (targetY - mouseY) * 0.05;

        coreGroup.rotation.y = elapsed * 0.12 + mouseX * 0.35;
        coreGroup.rotation.x = Math.sin(elapsed * 0.08) * 0.1 - mouseY * 0.35;

        ring1.rotation.z = elapsed * 0.09;
        ring2.rotation.z = -elapsed * 0.07;
        particleSystem.rotation.y = elapsed * 0.05;

        floatingObjects.forEach((obj) => {
          obj.angle += obj.speed;
          obj.mesh.position.x = Math.cos(obj.angle) * obj.radius;
          obj.mesh.position.z = Math.sin(obj.angle) * obj.radius;
          obj.mesh.position.y =
            obj.yOffset + Math.sin(elapsed * 1.2 + obj.angle) * 0.35;
          obj.mesh.rotation.x += obj.rotSpeed;
          obj.mesh.rotation.y += obj.rotSpeed * 1.2;
        });

        renderer.render(scene, camera);
      };

      animate();

      // IntersectionObserver: pause when off-screen
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isVisible = entry.isIntersecting;
          if (isVisible && isTabActive && !reqId) {
            clock.start();
            animate();
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(heroSection);

      // Page visibility change: pause when tab hidden
      const onVisibilityChange = () => {
        isTabActive = document.visibilityState === "visible";
        if (isVisible && isTabActive && !reqId) {
          clock.start();
          animate();
        }
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      // ResizeObserver on container
      const resizeObserver = new ResizeObserver(() => {
        const w = container.clientWidth || 600;
        const h = container.clientHeight || 500;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      resizeObserver.observe(container);

      // Cleanup
      return () => {
        if (reqId) cancelAnimationFrame(reqId);
        heroSection.removeEventListener("mousemove", onMouseMove as EventListener);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        observer.disconnect();
        resizeObserver.disconnect();
        renderer.dispose();
        disposables.forEach((d) => d.dispose());
        if (renderer.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch (err) {
      console.warn("WebGL initialization failed, falling back to CSS decor", err);
      setWebglError(true);
    }
  }, []);

  if (webglError) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/3 w-80 h-80 rounded-full bg-rose-500/10 blur-3xl" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute right-0 top-0 w-full md:w-[650px] lg:w-[750px] h-full min-h-[480px] pointer-events-none z-0 overflow-hidden flex items-center justify-center"
    />
  );
}

export default HeroGlobe;
