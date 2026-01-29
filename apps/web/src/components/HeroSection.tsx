'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import Link from 'next/link';
import { useClerk, useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';

// Helper to parse 'rgb(r, g, b)' or 'rgba(r, g, b, a)' string to {r, g, b}
const parseRgbColor = (colorString: string | null): { r: number; g: number; b: number } | null => {
    if (!colorString) return null;
    const match = colorString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)/);
    if (match) {
        return {
            r: parseInt(match[1], 10),
            g: parseInt(match[2], 10),
            b: parseInt(match[3], 10),
        };
    }
    return null;
};

// A simple SVG Play Icon
const PlayIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M8 5V19L19 12L8 5Z" />
    </svg>
);

// Plus Icon
const PlusIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19"></line>
        <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
);

// Paperclip/Attach Icon
const AttachIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
    </svg>
);

// Chat Icon
const ChatIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
);

// Arrow Up Icon
const ArrowUpIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="19" x2="12" y2="5"></line>
        <polyline points="5 12 12 5 19 12"></polyline>
    </svg>
);

// Chevron Down Icon
const ChevronDownIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
);

interface NavItem {
    id: string;
    label: string;
    onClick?: () => void;
    href?: string;
    target?: string;
}

const defaultNavItems: NavItem[] = [
    { id: 'home', label: 'Home', onClick: () => console.info('Default Home clicked') },
    { id: 'about', label: 'About', href: '#about-section' },
    { id: 'pricing', label: 'Pricing', onClick: () => console.info('Default Pricing clicked') },
    { id: 'get-started-nav', label: 'Get Started', onClick: () => console.info('Default Nav Get Started clicked') },
];

interface HeroSectionProps {
    heading?: string;
    tagline?: string;
    buttonText?: string;
    buttonHref?: string;
    imageUrl?: string;
    videoUrl?: string;
    videoAutoPlay?: boolean;
    videoLoop?: boolean;
    navItems?: NavItem[];
}

const HeroSection = ({
    heading = "Something you really want",
    tagline = "You can't live without this product. I'm sure of it.",
    buttonText = "Get Started",
    buttonHref,
    imageUrl,
    videoUrl,
    videoAutoPlay = false,
    videoLoop = false,
    navItems = defaultNavItems,
}: HeroSectionProps) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const targetRef = useRef<HTMLElement>(null);
    const mousePosRef = useRef<{ x: number | null; y: number | null }>({ x: null, y: null });
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
    const animationFrameIdRef = useRef<number | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const [showVideo, setShowVideo] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDropped, setIsDropped] = useState(false);
    const { openSignIn, loaded } = useClerk();
    const { isSignedIn, isLoaded: userLoaded } = useUser();
    const router = useRouter();

    const resolvedCanvasColorsRef = useRef({
        strokeStyle: { r: 128, g: 128, b: 128 }, // Default mid-gray
    });

    useEffect(() => {
        // For green background hero section, use white/light color for canvas arrow
        // This ensures visibility against the dark green background
        resolvedCanvasColorsRef.current.strokeStyle = { r: 255, g: 255, b: 255 }; // White for green background
    }, []);

    // Redirect signed-in users to /app
    useEffect(() => {
        if (userLoaded && isSignedIn) {
            router.push('/app');
        }
    }, [userLoaded, isSignedIn, router]);

    // Trigger drop-in animation on mount
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsDropped(true);
        }, 100);
        return () => clearTimeout(timer);
    }, []);

    // Detect when Clerk modal is actually open and visible
    useEffect(() => {
        let timeoutId: NodeJS.Timeout;
        
        const checkModal = () => {
            // Clear any pending checks
            if (timeoutId) {
                clearTimeout(timeoutId);
            }
            
            timeoutId = setTimeout(() => {
                // With routing="virtual", Clerk creates elements when openSignIn() is called
                // Look for backdrop AND content together - both must be visible
                const backdrop = document.querySelector('.cl-modalBackdrop');
                const content = document.querySelector('.cl-modalContent, .cl-rootBox');
                
                let modalIsOpen = false;
                
                if (backdrop && content) {
                    const backdropStyle = window.getComputedStyle(backdrop);
                    const contentStyle = window.getComputedStyle(content);
                    
                    // Both must be visible and positioned correctly
                    const backdropVisible = 
                        backdropStyle.display !== 'none' &&
                        backdropStyle.visibility !== 'hidden' &&
                        parseFloat(backdropStyle.opacity) > 0;
                    
                    const contentVisible = 
                        contentStyle.display !== 'none' &&
                        contentStyle.visibility !== 'hidden';
                    
                    modalIsOpen = backdropVisible && contentVisible;
                }
                
                setIsModalOpen(modalIsOpen);
            }, 100);
        };

        // Check initially - should be false
        checkModal();

        // Use MutationObserver to watch for modal changes
        const observer = new MutationObserver(checkModal);
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'style'],
        });

        return () => {
            observer.disconnect();
            if (timeoutId) {
                clearTimeout(timeoutId);
            }
        };
    }, []);

    const drawArrow = useCallback(() => {
        if (!canvasRef.current || !targetRef.current || !ctxRef.current) return;

        const targetEl = targetRef.current;
        const ctx = ctxRef.current;
        const mouse = mousePosRef.current;

        const x0 = mouse.x;
        const y0 = mouse.y;

        if (x0 === null || y0 === null) return;

        const rect = targetEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const a = Math.atan2(cy - y0, cx - x0);
        const x1 = cx - Math.cos(a) * (rect.width / 2 + 12);
        const y1 = cy - Math.sin(a) * (rect.height / 2 + 12);

        const midX = (x0 + x1) / 2;
        const midY = (y0 + y1) / 2;
        const offset = Math.min(200, Math.hypot(x1 - x0, y1 - y0) * 0.5);
        const t = Math.max(-1, Math.min(1, (y0 - y1) / 200));
        const controlX = midX;
        const controlY = midY + offset * t;
        
        const r = Math.sqrt((x1 - x0)**2 + (y1 - y0)**2);
        // Calculate distance from cursor to center of target element
        const distanceToCenter = Math.sqrt((x0 - cx)**2 + (y0 - cy)**2);
        const targetRadius = Math.max(rect.width, rect.height) / 2;
        
        // Check if cursor is hovering over the entire text box element
        const isOverTarget = x0 >= rect.left && x0 <= rect.right && y0 >= rect.top && y0 <= rect.bottom;
        
        // Declare opacity variable
        let opacity = 0;
        
        // If cursor is over the chat box, fade away completely
        if (isOverTarget) {
            opacity = 0; // Completely fade away when cursor is over the chat box
        } else {
            // Calculate base opacity based on distance when cursor is NOT over the box
            if (distanceToCenter > 100) {
                const maxDistance = 600;
                const minDistance = 100;
                const normalizedDistance = Math.min(1, Math.max(0, (maxDistance - distanceToCenter) / (maxDistance - minDistance)));
                opacity = normalizedDistance * 0.85; // Max opacity 0.85
            } else {
                opacity = 0;
            }
        } 

        const arrowColor = resolvedCanvasColorsRef.current.strokeStyle;
        ctx.strokeStyle = `rgba(${arrowColor.r}, ${arrowColor.g}, ${arrowColor.b}, ${opacity})`;
        // Increase line width for more visibility
        ctx.lineWidth = 2; // Changed from 1.5 to 2

        // Draw curve
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(controlX, controlY, x1, y1);
        // Adjust dash pattern for thicker line: longer dashes, similar gap
        ctx.setLineDash([10, 5]); // e.g., 10px dash, 5px gap
        ctx.stroke();
        ctx.restore();

        // Draw arrowhead
        const angle = Math.atan2(y1 - controlY, x1 - controlX);
        // Scale arrowhead with line width, base size 10 for lineWidth 1.5
        const headLength = 10 * (ctx.lineWidth / 1.5); 
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(
            x1 - headLength * Math.cos(angle - Math.PI / 6),
            y1 - headLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(x1, y1);
        ctx.lineTo(
            x1 - headLength * Math.cos(angle + Math.PI / 6),
            y1 - headLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !targetRef.current) return;

        ctxRef.current = canvas.getContext("2d");
        const ctx = ctxRef.current;

        if (!ctx) return;

        const updateCanvasSize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        const handleMouseMove = (e: MouseEvent) => {
            mousePosRef.current = { x: e.clientX, y: e.clientY };
        };

        window.addEventListener("resize", updateCanvasSize);
        window.addEventListener("mousemove", handleMouseMove);
        updateCanvasSize();

        const animateLoop = () => {
            if (ctx && canvas) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                // Only draw arrow if modal is not open
                if (!isModalOpen) {
                    drawArrow();
                }
            }
            animationFrameIdRef.current = requestAnimationFrame(animateLoop);
        };
        
        animateLoop();

        return () => {
            window.removeEventListener("resize", updateCanvasSize);
            window.removeEventListener("mousemove", handleMouseMove);
            if (animationFrameIdRef.current) {
                cancelAnimationFrame(animationFrameIdRef.current);
            }
        };
    }, [drawArrow, isModalOpen]);

    useEffect(() => {
        const videoElement = videoRef.current;
        if (videoElement && videoUrl) {
            // If autoplay is enabled, show video immediately
            if (videoAutoPlay) {
                setShowVideo(true);
            }

            const handleVideoEnd = () => {
                // Only hide video if not looping
                if (!videoLoop) {
                    setShowVideo(false);
                    videoElement.currentTime = 0;
                }
            };

            if (showVideo) {
                videoElement.play().catch((error) => {
                    console.error("HeroSection: Error playing video:", error);
                    if (!videoAutoPlay) {
                        setShowVideo(false);
                    }
                });
                if (!videoLoop) {
                    videoElement.addEventListener('ended', handleVideoEnd);
                }
            } else {
                videoElement.pause();
            }

            return () => {
                videoElement.removeEventListener('ended', handleVideoEnd);
            };
        }
    }, [showVideo, videoUrl, videoAutoPlay, videoLoop]);

    const handlePlayButtonClick = () => {
        if (videoUrl) {
            setShowVideo(true);
        }
    };

    const handlePromptSubmit = useCallback(() => {
        if (!loaded || !userLoaded) {
            console.log('Clerk not loaded yet');
            return;
        }

        if (isSignedIn) {
            router.push("/app");
            return;
        }

        console.log('Opening sign in modal');
        try {
            window.dispatchEvent(new CustomEvent("clerk:open-signin"));
            openSignIn({
                redirectUrl: "/app",
                fallbackRedirectUrl: "/app",
            });
        } catch (error) {
            console.error('Error opening sign in:', error);
        }
    }, [loaded, userLoaded, isSignedIn, openSignIn, router]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handlePromptSubmit();
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#1C1C1C] text-white">
            {/* Green accent hero section with blurred logo background - green area limited to top portion */}
            <div className="relative text-white pb-24 overflow-hidden bg-[#1C1C1C]">
                {/* Blurred logo background layer */}
                <div
                    className="absolute inset-0 bg-no-repeat opacity-80"
                    style={{
                        backgroundImage: 'url(/assets/anni_logo_green.png)',
                        backgroundSize: '85%',
                        backgroundPosition: 'center 40%',
                        filter: 'blur(30px) brightness(1.3) saturate(1.5)',
                        transform: isDropped ? 'scale(1)' : 'scale(0.5)',
                        transition: 'transform 1.5s ease-out'
                    }}
                />

                {/* Content layer */}
                <div className="relative z-10">
            <nav className="w-full max-w-screen-md mx-auto flex flex-wrap justify-center sm:justify-between items-center px-4 sm:px-8 py-4 text-sm">
                {navItems.map((item) => {
                    const handleClick = item.onClick || (item.id === 'get-started-nav' && item.href === '/sign-up' 
                        ? (e: React.MouseEvent) => {
                            e.preventDefault();
                            handlePromptSubmit();
                        }
                        : undefined);
                    
                    const { key, ...commonProps } = {
                        key: item.id,
                        className: "py-2 px-3 sm:px-4 rounded-md text-white/80 hover:text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/50 transition-colors duration-150 ease-in-out whitespace-nowrap",
                        onClick: handleClick,
                    };
                    
                    // If it's the Get Started button with sign-up href, render as button to trigger modal
                    if (item.id === 'get-started-nav' && item.href === '/sign-up') {
                        return (
                            <button key={key} type="button" {...commonProps}>
                                {item.label}
                            </button>
                        );
                    }
                    
                    if (item.href) {
                        // Use Next.js Link for internal routes (starting with '/')
                        // Use regular anchor for hash links or external links
                        const isInternalLink = item.href.startsWith('/') && !item.href.startsWith('//');
                        if (isInternalLink && !item.target) {
                            return (
                                <Link 
                                    key={key}
                                    href={item.href} 
                                    {...commonProps}
                                >
                                    {item.label}
                                </Link>
                            );
                        }
                        return (
                            <a 
                                key={key}
                                href={item.href} 
                                target={item.target} 
                                rel={item.target === '_blank' ? 'noopener noreferrer' : undefined} 
                                {...commonProps}
                            >
                                {item.label}
                            </a>
                        );
                    }
                    return (
                        <button key={key} type="button" {...commonProps}>
                            {item.label}
                        </button>
                    );
                })}
            </nav>

                <main className="flex flex-col items-center justify-center -mt-24">
                    <div className="mt-12 sm:mt-16 lg:mt-24 flex flex-col items-center">
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-center px-4 text-white drop-shadow-lg">
                            {heading}
                        </h1>
                        <p className="mt-3 block text-white/90 text-center text-base sm:text-lg px-4 max-w-xl drop-shadow-md">
                            {tagline}
                        </p>
                    </div>

                    {/* Prompt Text Box - Lovable style */}
                    <div className="mt-8 w-full max-w-3xl mx-auto px-4">
                        <div 
                            ref={targetRef as React.RefObject<HTMLDivElement>} 
                            className="relative bg-chat-box rounded-full border border-white/10 shadow-xl focus-visible:outline-none focus-visible:ring-0 focus-visible:shadow-xl focus-visible:border-white/10"
                            tabIndex={-1}
                            style={{ outline: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }}
                            onFocus={(e) => e.currentTarget.blur()}
                        >
                            <div className="flex items-center gap-3 px-6 py-4 sm:py-5">
                                {/* Left controls */}
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <button
                                        type="button"
                                        className="p-1.5 text-white/60 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
                                        aria-label="Add"
                                    >
                                        <PlusIcon className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        className="flex items-center gap-1.5 px-3 py-1.5 text-white/60 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-white/50 text-sm"
                                    >
                                        <AttachIcon className="w-3.5 h-3.5" />
                                        <span>Attach</span>
                                    </button>
                                </div>
                                
                                {/* Input field */}
                                <input
                                    ref={inputRef}
                                    type="text"
                                    placeholder="Ask Anni Video to create a video demo for my..."
                                    className="flex-1 bg-transparent text-white placeholder:text-white/50 outline-none text-base sm:text-lg px-2 border-none focus:border-none focus:ring-0 focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:shadow-none focus-visible:border-none focus-visible:ring-offset-0"
                                    style={{ outline: 'none', boxShadow: 'none' }}
                                    onKeyDown={handleKeyDown}
                                />
                                
                                {/* Right controls */}
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <button
                                        type="button"
                                        onClick={handlePromptSubmit}
                                        className="p-2 bg-accent hover:bg-[#1a5a42] text-white rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-white/50 shadow-sm"
                                        aria-label="Submit"
                                    >
                                        <ArrowUpIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 lg:mt-16 w-full max-w-screen-sm mx-auto overflow-hidden px-4 sm:px-2">
                        <div className="bg-white/20 rounded-[2rem] p-[0.25rem] backdrop-blur-sm">
                            <div className="relative h-64 sm:h-72 md:h-80 lg:h-96 rounded-[1.75rem] bg-white/10 backdrop-blur-sm flex items-center justify-center overflow-hidden shadow-xl">
                            {imageUrl && !videoAutoPlay && (
                                <img
                                    src={imageUrl}
                                    alt="Preview"
                                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                                        showVideo ? 'opacity-0 pointer-events-none' : 'opacity-100'
                                    }`}
                                />
                            )}
                            {videoUrl && (
                                <video
                                    ref={videoRef}
                                    src={videoUrl}
                                    muted
                                    playsInline
                                    loop={videoLoop}
                                    autoPlay={videoAutoPlay}
                                    className={`w-full h-full object-cover transition-opacity duration-300 ${
                                        showVideo || videoAutoPlay ? 'opacity-100' : 'opacity-0 pointer-events-none'
                                    }`}
                                />
                            )}
                                {!showVideo && !videoAutoPlay && videoUrl && imageUrl && (
                                    <button
                                        onClick={handlePlayButtonClick}
                                        className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-20 p-2 sm:p-3 bg-white/30 hover:bg-white/50 text-white backdrop-blur-sm rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
                                        aria-label="Play video"
                                    >
                                        <PlayIcon className="w-4 h-4 sm:w-5 sm:h-6" />
                                    </button>
                                )}
                                {!imageUrl && !videoUrl && (
                                    <div className="text-white/60 italic">Card Content Area</div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
                </div>
            </div>
            {/* Spacing for rest of page - footer will be neutral */}
            <div className="h-12 sm:h-16 md:h-24"></div>
            <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-10"></canvas>
        </div>
    );
};

export { HeroSection };
export type { HeroSectionProps, NavItem };
