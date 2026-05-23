/**
 * Ceylonar B2B Solutions
 * Full-Screen Fixed Background Canvas Logo Particle Physics System
 * Theme: Copper, White, Black
 */

class LogoParticleSystem {
    constructor(canvasId, imageSrc) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
        this.imageSrc = imageSrc;
        
        // Define canvas sizing (full screen)
        this.resizeCanvas();
        
        this.particles = [];
        this.mouse = {
            x: null,
            y: null,
            radius: 120, // Slightly larger radius for full-screen interactions
            active: false
        };
        
        this.imageLoaded = false;
        this.animationFrameId = null;
        this.time = 0;
        this.scrollY = 0;
        
        // Logo dimensions captured on load for centering calculations
        this.logoWidth = 360;
        this.logoHeight = 360;
        
        // Configuration for realistic & sharp rendering
        this.particleSampleStep = 2; // Sharp high-resolution sampling
        this.springStrength = 0.06;   // Snap-back stiffness
        this.friction = 0.88;        // Resistance
        this.mouseRepelStrength = 22; // Push force
        
        this.init();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;
        
        // Adjust mouse radius based on screen size
        if (this.mouse) {
            this.mouse.radius = Math.min(130, Math.max(80, window.innerWidth * 0.08));
        }
    }

    init() {
        this.logoImage = new Image();
        
        this.logoImage.onload = () => {
            this.imageLoaded = true;
            this.buildFromImage();
            this.animate();
        };

        this.logoImage.onerror = () => {
            console.warn("Logo image failed to load. Falling back to dynamic text-based particles.");
            this.imageLoaded = false;
            this.buildFromText();
            this.animate();
        };

        // Use base64 if available to prevent CORS failures on file:// protocol
        this.logoImage.src = typeof CEYLONAR_LOGO_BASE64 !== 'undefined' ? CEYLONAR_LOGO_BASE64 : this.imageSrc;

        this.bindEvents();
    }

    bindEvents() {
        // Track mouse globally on window since canvas has pointer-events: none
        const handleMouseMove = (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
            this.mouse.active = true;
        };

        const handleMouseLeave = () => {
            this.mouse.x = null;
            this.mouse.y = null;
            this.mouse.active = false;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseleave', handleMouseLeave);
        
        // Global touch coordinates
        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                this.mouse.x = e.touches[0].clientX;
                this.mouse.y = e.touches[0].clientY;
                this.mouse.active = true;
            }
        }, { passive: true });

        window.addEventListener('touchend', handleMouseLeave);
        
        // Window Resize: update origins fluidly
        window.addEventListener('resize', () => {
            const oldCenterX = this.centerX;
            const oldCenterY = this.centerY;
            
            this.resizeCanvas();
            
            // Shift origins by delta instead of rebuilding particles
            const dx = this.centerX - oldCenterX;
            const dy = this.centerY - oldCenterY;
            
            const count = this.particles.length;
            for (let i = 0; i < count; i++) {
                this.particles[i].shiftOrigin(dx, dy);
            }
        });

        // Parallax scroll tracking
        window.addEventListener('scroll', () => {
            this.scrollY = window.scrollY;
        }, { passive: true });
    }

    buildFromImage() {
        const offscreenCanvas = document.createElement('canvas');
        const offCtx = offscreenCanvas.getContext('2d');
        
        // Keep extraction buffer resolution around 400px to maintain crisp particle densities
        offscreenCanvas.width = 400;
        offscreenCanvas.height = 400;
        
        const scale = Math.min(320 / this.logoImage.width, 320 / this.logoImage.height);
        this.logoWidth = this.logoImage.width * scale;
        this.logoHeight = this.logoImage.height * scale;
        const x = (offscreenCanvas.width - this.logoWidth) / 2;
        const y = (offscreenCanvas.height - this.logoHeight) / 2;
        
        offCtx.clearRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);
        offCtx.drawImage(this.logoImage, x, y, this.logoWidth, this.logoHeight);
        
        let imgData;
        try {
            imgData = offCtx.getImageData(0, 0, offscreenCanvas.width, offscreenCanvas.height);
        } catch (error) {
            console.warn("CORS Security Error or canvas tainted. Falling back to dynamic text-particles.");
            this.buildFromText();
            return;
        }
        
        const data = imgData.data;
        this.particles = [];
        
        // Centering offsets relative to screen coordinates
        const startX = this.centerX - (offscreenCanvas.width / 2);
        const startY = this.centerY - (offscreenCanvas.height / 2);
        
        for (let row = 0; row < offscreenCanvas.height; row += this.particleSampleStep) {
            for (let col = 0; col < offscreenCanvas.width; col += this.particleSampleStep) {
                const index = (row * offscreenCanvas.width + col) * 4;
                const r = data[index];
                const g = data[index + 1];
                const b = data[index + 2];
                const a = data[index + 3];
                
                // Skip transparent and white background pixels
                if (a > 60 && !(r > 245 && g > 245 && b > 245)) {
                    // Retain exact original pixel colors
                    const color = `rgba(${r}, ${g}, ${b}, ${a / 255})`;
                    
                    // Local offsets relative to center for window resizing
                    const offsetX = col - (offscreenCanvas.width / 2);
                    const offsetY = row - (offscreenCanvas.height / 2);
                    
                    this.particles.push(new Particle(
                        this.centerX + offsetX, 
                        this.centerY + offsetY, 
                        offsetX,
                        offsetY,
                        color, 
                        this.springStrength, 
                        this.friction
                    ));
                }
            }
        }
    }

    buildFromText() {
        const offscreenCanvas = document.createElement('canvas');
        const offCtx = offscreenCanvas.getContext('2d');
        
        offscreenCanvas.width = 400;
        offscreenCanvas.height = 400;
        
        offCtx.clearRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);
        
        // Symbol "C" (Copper)
        offCtx.fillStyle = '#B87333';
        offCtx.textAlign = 'center';
        offCtx.textBaseline = 'middle';
        offCtx.font = '800 130px Space Grotesk';
        offCtx.fillText('C', offscreenCanvas.width / 2, offscreenCanvas.height / 2 - 35);
        
        // Brand Title (White)
        offCtx.font = '700 32px Outfit';
        offCtx.fillStyle = '#ffffff';
        offCtx.fillText('CEYLONAR', offscreenCanvas.width / 2, offscreenCanvas.height / 2 + 55);

        // Subtitle (Copper light)
        offCtx.font = '500 13px Outfit';
        offCtx.fillStyle = '#d27d2d';
        offCtx.fillText('B2B SOLUTIONS', offscreenCanvas.width / 2, offscreenCanvas.height / 2 + 95);
        
        const imgData = offCtx.getImageData(0, 0, offscreenCanvas.width, offscreenCanvas.height);
        const data = imgData.data;
        this.particles = [];
        
        for (let row = 0; row < offscreenCanvas.height; row += this.particleSampleStep) {
            for (let col = 0; col < offscreenCanvas.width; col += this.particleSampleStep) {
                const index = (row * offscreenCanvas.width + col) * 4;
                const r = data[index];
                const g = data[index + 1];
                const b = data[index + 2];
                const a = data[index + 3];
                
                if (a > 100) {
                    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
                    let color;
                    if (luminance > 220) {
                        color = `rgba(255, 255, 255, ${a / 255})`;
                    } else {
                        color = `rgba(184, 115, 51, ${a / 255})`;
                    }
                    
                    const offsetX = col - (offscreenCanvas.width / 2);
                    const offsetY = row - (offscreenCanvas.height / 2);
                    
                    this.particles.push(new Particle(
                        this.centerX + offsetX, 
                        this.centerY + offsetY, 
                        offsetX,
                        offsetY,
                        color, 
                        this.springStrength, 
                        this.friction
                    ));
                }
            }
        }
    }

    animate() {
        this.time += 0.015;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw soft metallic dark copper background glow
        this.drawAmbient();
        
        const count = this.particles.length;
        for (let i = 0; i < count; i++) {
            const p = this.particles[i];
            p.update(this.mouse, this.time, this.scrollY, this.mouseRepelStrength);
            p.draw(this.ctx);
        }
        
        this.animationFrameId = requestAnimationFrame(() => this.animate());
    }

    drawAmbient() {
        const grad = this.ctx.createRadialGradient(
            this.centerX, this.centerY - (this.scrollY * 0.35), 20, 
            this.centerX, this.centerY - (this.scrollY * 0.35), 300
        );
        grad.addColorStop(0, 'rgba(184, 115, 51, 0.05)');
        grad.addColorStop(0.5, 'rgba(140, 79, 43, 0.02)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        this.ctx.fillStyle = grad;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY - (this.scrollY * 0.35), 300, 0, Math.PI * 2);
        this.ctx.fill();
    }
}

class Particle {
    constructor(x, y, offsetX, offsetY, color, springStrength, friction) {
        this.originX = x;
        this.originY = y;
        this.offsetX = offsetX;
        this.offsetY = offsetY;
        
        // Random outer scatter start
        const angle = Math.random() * Math.PI * 2;
        const dist = 400 + Math.random() * 200;
        this.x = x + Math.cos(angle) * dist;
        this.y = y + Math.sin(angle) * dist;
        
        this.color = color;
        this.vx = 0;
        this.vy = 0;
        this.size = Math.random() * 1.6 + 1.2; // Realistic tiny pixels
        
        this.ease = springStrength + Math.random() * 0.02;
        this.friction = friction;
    }

    shiftOrigin(dx, dy) {
        this.originX += dx;
        this.originY += dy;
    }

    update(mouse, time, scrollY, mouseRepelStrength) {
        // Parallax adjustment: target shifts up slowly as page scrolls down
        const targetY = this.originY - (scrollY * 0.35);
        const targetX = this.originX;

        // 1. Elastic spring return physics to targets
        const dxOrigin = targetX - this.x;
        const dyOrigin = targetY - this.y;
        
        this.vx += dxOrigin * this.ease;
        this.vy += dyOrigin * this.ease;
        
        // Gentle organic waving wave (liquid metal feel)
        this.vx += Math.sin(time + this.offsetY * 0.03) * 0.015;
        this.vy += Math.cos(time + this.offsetX * 0.03) * 0.015;

        // 2. Mouse repulsion physics (from global viewport pointer coords)
        if (mouse.x !== null && mouse.y !== null && mouse.active) {
            const dxMouse = this.x - mouse.x;
            const dyMouse = this.y - mouse.y;
            const distance = dxMouse * dxMouse + dyMouse * dyMouse;
            const influenceRadiusSq = mouse.radius * mouse.radius;
            
            if (distance < influenceRadiusSq) {
                const dist = Math.sqrt(distance);
                const force = (mouse.radius - dist) / mouse.radius;
                const angle = Math.atan2(dyMouse, dxMouse);
                
                // Vortex swirl scattering
                const swirlAngle = angle + (Math.PI / 8); 
                
                this.vx += Math.cos(swirlAngle) * force * mouseRepelStrength;
                this.vy += Math.sin(swirlAngle) * force * mouseRepelStrength;
            }
        }
        
        // 3. Friction & velocity updates
        this.vx *= this.friction;
        this.vy *= this.friction;
        
        this.x += this.vx;
        this.y += this.vy;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
    }
}

// Instantiate fixed particle logo background system on load
window.addEventListener('DOMContentLoaded', () => {
    new LogoParticleSystem('logo-canvas', 'ceylonar logo.png');
});
