'use client';

import React, { useRef, useEffect } from 'react';
import { useTelemetry } from '../../context/TelemetryContext';
import { HUDFrame } from '../common/HUDFrame';
import { Globe, Radio, Signal, Shield, Wifi } from 'lucide-react';
import * as THREE from 'three';

export const OrbitalGlobe = () => {
  const { telemetry } = useTelemetry();
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth || 340;
    const height = 260;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 4.2;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    mountRef.current.appendChild(renderer.domElement);

    // Earth Sphere Wireframe / Tech Globe
    const globeGeo = new THREE.SphereGeometry(1.4, 32, 32);
    const globeMat = new THREE.MeshBasicMaterial({
      color: 0x00f3ff,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    scene.add(globeMesh);

    // Inner glowing core
    const coreGeo = new THREE.SphereGeometry(1.35, 16, 16);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x050814,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);

    // Orbital Ring Line
    const orbitCurve = new THREE.EllipseCurve(0, 0, 2.1, 2.1, 0, 2 * Math.PI, false, 0);
    const points = orbitCurve.getPoints(64);
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(
      points.map((p) => new THREE.Vector3(p.x, p.y * 0.4, p.y * 0.8))
    );
    const orbitMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6 });
    const orbitLine = new THREE.Line(orbitGeo, orbitMat);
    scene.add(orbitLine);

    // Spacecraft Satellite Dot
    const satGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const satMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const satMesh = new THREE.Mesh(satGeo, satMat);
    scene.add(satMesh);

    let animId: number;
    let angle = 0;

    const animate = () => {
      angle += 0.015;
      globeMesh.rotation.y += 0.003;

      // Move satellite along ellipse orbit
      satMesh.position.x = 2.1 * Math.cos(angle);
      satMesh.position.y = 2.1 * Math.sin(angle) * 0.4;
      satMesh.position.z = 2.1 * Math.sin(angle) * 0.8;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <HUDFrame title="EARTH ORBITAL TRACK & SATELLITE TELEMETRY" glowColor="cyan">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        {/* 3D Canvas Mount */}
        <div className="relative w-full md:w-1/2 flex items-center justify-center bg-slate-950/60 rounded-xl border border-cyan-500/20 overflow-hidden">
          <div ref={mountRef} className="w-full flex justify-center" />
          <div className="absolute bottom-2 left-3 flex items-center gap-1.5 text-[10px] font-mono text-cyan-400">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span>MYTHRI HORIZON-1 (408.5 KM)</span>
          </div>
        </div>

        {/* Telemetry Stats Grid */}
        <div className="w-full md:w-1/2 grid grid-cols-2 gap-3 text-xs font-mono">
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
              <Signal className="w-3 h-3 text-cyan-400" />
              Signal Strength
            </div>
            <div className="text-lg font-bold text-cyan-300 mt-1">{telemetry.signalStrengthPct}%</div>
            <div className="text-[10px] text-emerald-400 mt-0.5">Sub-Space Relay OK</div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
              <Radio className="w-3 h-3 text-blue-400" />
              Latency (Earth)
            </div>
            <div className="text-lg font-bold text-blue-300 mt-1">{telemetry.latencyMs} ms</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Packet Loss: {telemetry.packetLossPct}%</div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase">Orbit Altitude</div>
            <div className="text-lg font-bold text-slate-200 mt-1">{telemetry.orbitAltitudeKm} km</div>
            <div className="text-[10px] text-cyan-400 mt-0.5">Low Earth Orbit (LEO)</div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase">Velocity</div>
            <div className="text-lg font-bold text-slate-200 mt-1">{(telemetry.velocityKmh / 1000).toFixed(1)}k km/h</div>
            <div className="text-[10px] text-indigo-400 mt-0.5">Mach 22.5</div>
          </div>
        </div>
      </div>
    </HUDFrame>
  );
};
