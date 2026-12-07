
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

const features = [
  {
    title: "Browse Jobs",
    description:
      "Search thousands of job listings filtered by location, type, and salary. Find the perfect role that matches your skills.",
    // iconSrc: "/images/browse.png",
  },
  {
    title: "Build Your Network",
    description:
      "Connect with employers, candidates and industry professionals. Grow your professional network and open new doors.",
    // iconSrc: "/images/build.png",
  },
  {
    title: "Smart Applications",
    description:
      "Apply with your TalentLink profile and resume. Track every application status in real time from your dashboard.",
    // iconSrc: "/images/apply.png",
  },
  {
    title: "Post Jobs Easily",
    description:
      "Employers can post job openings in minutes and manage all applications from one clean dashboard.",
    // iconSrc: "/images/post-jobs.svg",
  },
  {
    title: "Real Time Notifications",
    description:
      "Get instant email alerts when your application status changes or when someone connects with you.",
    // iconSrc: "/images/notifications.svg",
  },
  {
    title: "Social Feed",
    description:
      "Share updates, engage with the professional community and discover opportunities through your network.",
    // iconSrc: "/images/social-feed.svg",
  },
];


const candidateSteps = [
  {
    title: "Create Your Profile",
    description:
      "Sign up and build your professional profile. Add your skills, experience and resume to stand out.",
  },
  {
    title: "Browse & Apply",
    description:
      "Search jobs by title, location or type. Apply with one click using your TalentLink profile.",
  },
  {
    title: "Track & Connect",
    description:
      "Track your application status in real time and connect with employers directly on the platform.",
  },
];

const employerSteps = [
  {
    title: "Create Company Profile",
    description:
      "Register your company, add your logo, bio and industry so candidates can learn about you.",
  },
  {
    title: "Post Job Openings",
    description:
      "Create detailed job listings with requirements, salary range and job type in minutes.",
  },
  {
    title: "Review & Hire",
    description:
      "Review applications, download resumes, update candidate status and hire the best talent.",
  },
];

const testimonials = [
  {
    initial: "A",
    name: "Adaeze Okafor",
    role: "Junior Frontend Developer",
    quote:
      "I landed my first tech job within 3 weeks of joining TalentLink. The application tracking feature made the whole process stress-free.",
  },
  {
    initial: "K",
    name: "Kunle Adeyemi",
    role: "CTO, TechForce Nigeria",
    quote:
      "We hired three amazing developers through TalentLink in under a month. The quality of candidates on this platform is exceptional.",
  },
  {
    initial: "T",
    name: "Tomiwa Bello",
    role: "Full Stack Developer",
    quote:
      "The social feed and networking features are what set TalentLink apart. I connected with my current employer through a post I made.",
  },
];

function ParticleNetwork() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let animationFrame = null;
    let isVisible = false;
    let initializationStarted = false;
    let startAnimation = null;
    let cleanupRenderer = () => { };
    let disposed = false;

    const initialize = async () => {
      const THREE = await import("three");
      if (disposed) return;

      const width = Math.max(container.clientWidth, 400);
      const height = Math.max(container.clientHeight, 400);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);
      camera.position.z = 4;

      const positions = [
        [0, 0, 0], [2, 1, -1], [-2, 1, -1], [1, -1.5, 0.5],
        [-1, -1.5, 0.5], [0, 2, 0.5], [2.5, -0.5, -0.5],
        [-2.5, -0.5, -0.5], [1.5, 0.5, 1.5], [-1.5, 0.5, 1.5],
        [0, -2, 0], [2, 1.5, -1], [-2, 1.5, -1],
      ];

      const connections = [
        [0, 1], [0, 2], [0, 3], [0, 4], [0, 5],
        [1, 5], [2, 5], [1, 6], [2, 7], [3, 6],
        [4, 7], [5, 0], [6, 7], [8, 9], [1, 8],
        [2, 9], [3, 10], [4, 10], [11, 0], [12, 0],
      ];

      const colors = [0x00ff00, 0x00dd00, 0x00bb00];
      const nodes = positions.map((position, index) => {
        const color = new THREE.Color(colors[index % 3]);
        const geometry = new THREE.SphereGeometry(0.4, 32, 32);
        const material = new THREE.MeshPhongMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.6,
          shininess: 100,
        });

        const sphere = new THREE.Mesh(geometry, material);
        sphere.position.set(...position);
        scene.add(sphere);

        return {
          mesh: sphere,
          originalPos: new THREE.Vector3(...position),
          speed: 0.3 + Math.random() * 0.4,
          amount: 0.2 + Math.random() * 0.25,
          phaseX: Math.random() * Math.PI * 2,
          phaseY: Math.random() * Math.PI * 2,
          phaseZ: Math.random() * Math.PI * 2,
          xFactor: 0.8 + Math.random() * 0.4,
          yFactor: 0.8 + Math.random() * 0.4,
          zFactor: 0.8 + Math.random() * 0.4,
        };
      });

      const lineGroup = new THREE.Group();

      connections.forEach(([a, b]) => {
        const geometry = new THREE.BufferGeometry().setFromPoints([
          nodes[a].mesh.position.clone(),
          nodes[b].mesh.position.clone(),
        ]);

        const material = new THREE.LineBasicMaterial({
          color: 0x00ff00,
          opacity: 0.5,
          transparent: true,
        });

        lineGroup.add(new THREE.Line(geometry, material));
      });

      scene.add(lineGroup);
      scene.add(new THREE.AmbientLight(0xffffff, 0.5));

      const light1 = new THREE.PointLight(0x00ff00, 2, 20);
      light1.position.set(3, 3, 3);
      scene.add(light1);

      const light2 = new THREE.PointLight(0x00dd00, 1.5, 15);
      light2.position.set(-3, -2, 2);
      scene.add(light2);

      let time = 0;

      const animate = () => {
        if (!isVisible || disposed) {
          animationFrame = null;
          return;
        }

        animationFrame = requestAnimationFrame(animate);
        time += 0.003;

        scene.rotation.y = time * 0.2;
        scene.rotation.x = Math.sin(time * 0.15) * 0.15;

        nodes.forEach((node, index) => {
          const {
            mesh, originalPos, speed, amount,
            phaseX, phaseY, phaseZ, xFactor, yFactor, zFactor,
          } = node;

          mesh.position.x =
            originalPos.x +
            Math.sin(time * speed + phaseX + index * 0.6) * amount * xFactor;
          mesh.position.y =
            originalPos.y +
            Math.cos(time * speed * 0.85 + phaseY - index * 0.4) * amount * yFactor;
          mesh.position.z =
            originalPos.z +
            Math.sin(time * speed * 0.7 + phaseZ + index * 0.9) * amount * zFactor;

          mesh.position.x += Math.sin(time * 0.6 + phaseY) * 0.12;
          mesh.position.y += Math.sin(time * 0.5 + phaseZ) * 0.12;
          mesh.position.z += Math.cos(time * 0.4 + phaseX) * 0.1;

          mesh.rotation.x += 0.001;
          mesh.rotation.y += 0.002;
        });

        connections.forEach(([a, b], index) => {
          const line = lineGroup.children[index];
          const points = line.geometry.attributes.position.array;

          points[0] = nodes[a].mesh.position.x;
          points[1] = nodes[a].mesh.position.y;
          points[2] = nodes[a].mesh.position.z;
          points[3] = nodes[b].mesh.position.x;
          points[4] = nodes[b].mesh.position.y;
          points[5] = nodes[b].mesh.position.z;

          line.geometry.attributes.position.needsUpdate = true;
        });

        renderer.render(scene, camera);
      };

      const handleResize = () => {
        const newWidth = Math.max(container.clientWidth, 400);
        const newHeight = Math.max(container.clientHeight, 400);
        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(newWidth, newHeight);
      };

      window.addEventListener("resize", handleResize);
      cleanupRenderer = () => {
        window.removeEventListener("resize", handleResize);

        scene.traverse((object) => {
          if (object.geometry) object.geometry.dispose();
          if (object.material) {
            if (Array.isArray(object.material)) {
              object.material.forEach((material) => material.dispose());
            } else {
              object.material.dispose();
            }
          }
        });

        renderer.dispose();
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };

      startAnimation = () => {
        if (animationFrame === null) {
          animationFrame = requestAnimationFrame(animate);
        }
      };

      if (isVisible) startAnimation();
    };

    const handleVisibilityChange = ([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible && !initializationStarted) {
        initializationStarted = true;
        initialize().catch((error) => {
          console.error("Could not initialize particle network:", error);
        });
      } else if (isVisible) {
        startAnimation?.();
      } else if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
    };

    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(handleVisibilityChange);

    if (observer) {
      observer.observe(container);
    } else {
      handleVisibilityChange([{ isIntersecting: true }]);
    }

    return () => {
      disposed = true;
      observer?.disconnect();
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
      cleanupRenderer();
    };
  }, []);

  return <div ref={containerRef} className="h-[500px] w-full" />;
}

function Logo({ footer = false }) {
  return (
    <Link href="/" className="flex items-center gap-2">
      <Image
        src="/images/logo.png"
        alt="TalentLink Logo"
        width={32}
        height={32}
        className="h-8 w-auto"
      />
      <span
        className={`text-xl font-bold ${footer ? "text-white" : "text-[#222222] dark:text-white"}`}
      >
        Talent<span className="text-[#009B77]">Link</span>
      </span>
    </Link>
  );
}

export default function Home() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = (
    <>
      <Link href="/jobs" className="font-medium text-[#4B5563] transition-colors hover:text-[#009B77] dark:text-[#D9D9D9]">
        Browse Jobs
      </Link>
      <a href="/login" className="font-medium text-[#4B5563] transition-colors hover:text-[#009B77] dark:text-[#D9D9D9]">
        Login
      </a>
      <a href="/signup" className="rounded-lg bg-[#009B77] px-5 py-2 font-medium text-white transition-colors hover:bg-[#007A5E]">
        Get Started
      </a>
    </>
  );

  return (
    <main className="min-h-screen bg-[#FCFCFC] font-sans text-[#222222] dark:bg-[#022F1F] dark:text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-[#E5E7EB] bg-[#FCFCFC] shadow-sm dark:border-[#014421] dark:bg-[#022F1F]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo />

          <div className="hidden items-center gap-4 md:flex">
            {navLinks}
            <ThemeToggle />
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
              className="p-2 text-[#222222] dark:text-white"
            >
              <img
                src={
                  mobileOpen
                    ? "/images/cancel.png"
                    : "/images/hamburger.png"
                }
                alt=""
                aria-hidden="true"
                className="h-6 w-6"
              />
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="flex flex-col gap-4 border-t border-[#E5E7EB] bg-[#FCFCFC] px-4 py-4 dark:border-[#014421] dark:bg-[#022F1F] md:hidden">
            {navLinks}
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="flex min-h-screen items-center bg-gradient-to-br from-[#014421] to-[#009B77] dark:from-[#022F1F] dark:to-[#014421]">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:grid-cols-2">
          <div className="text-white">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-[#D9D9D9]">
              Welcome to TalentLink
            </p>
            <h1 className="mb-6 text-4xl font-bold leading-tight md:text-6xl">
              Where Talent Owners &amp; Talent Finders{" "}
              <span className="text-[#D9D9D9]">Meet</span>
            </h1>
            <p className="mb-8 text-lg leading-relaxed text-[#D9D9D9]">
              TalentLink connects the best candidates with the best companies.
              Find your dream job or hire exceptional talent, all in one platform.
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="/jobs" className="rounded-lg bg-white px-8 py-3 font-semibold text-[#009B77] transition-colors hover:bg-[#D9D9D9]">
                Find a Job
              </a>
              <a href="/signup?role=employer" className="rounded-lg border-2 border-white px-8 py-3 font-semibold text-white transition-colors hover:bg-white hover:text-[#009B77]">
                Hire Talent
              </a>
            </div>
          </div>

          <div className="hidden items-center justify-center md:flex">
            <ParticleNetwork />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-[#FCFCFC] py-20 dark:bg-[#022F1F]">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-16 text-center">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-[#009B77] dark:text-[#D9D9D9]">
              Why TalentLink
            </p>
            <h2 className="mb-4 text-3xl font-bold md:text-5xl">
              Everything You Need in One Place
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-[#4B5563] dark:text-[#D9D9D9]">
              Whether you&apos;re looking for your next opportunity or searching
              for the perfect candidate, TalentLink has the tools to make it happen.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-8 shadow-sm transition-shadow hover:shadow-md dark:border-[#009B77]/20 dark:bg-[#014421]"
              >
                {/*
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#009B77]/10">
                  <img
                    src={feature.iconSrc}
                    alt=""
                    aria-hidden="true"
                    className="h-6 w-6"
                  />
                </div>*/}
                <h3 className="mb-3 text-xl font-bold">{feature.title}</h3>
                <p className="leading-relaxed text-[#4B5563] dark:text-[#D9D9D9]">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-20 dark:bg-[#014421]">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-16 text-center">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-[#009B77] dark:text-[#D9D9D9]">
              Simple Process
            </p>
            <h2 className="mb-4 text-3xl font-bold md:text-5xl">
              How TalentLink Works
            </h2>
            <p className="text-lg text-[#4B5563] dark:text-[#D9D9D9]">
              Get started in minutes whether you&apos;re a candidate or an employer.
            </p>
          </div>

          <div className="grid gap-16 md:grid-cols-2">
            <div>
              <h3 className="mb-8 text-2xl font-bold text-[#009B77] dark:text-[#D9D9D9]">
                For Candidates
              </h3>
              <div className="flex flex-col gap-8">
                {candidateSteps.map((step, index) => (
                  <div key={step.title} className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#009B77] font-bold text-white">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="mb-1 font-bold">{step.title}</h4>
                      <p className="text-[#4B5563] dark:text-[#D9D9D9]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-8 text-2xl font-bold text-[#014421] dark:text-[#D9D9D9]">
                For Employers
              </h3>
              <div className="flex flex-col gap-8">
                {employerSteps.map((step, index) => (
                  <div key={step.title} className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#014421] font-bold text-white">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="mb-1 font-bold">{step.title}</h4>
                      <p className="text-[#4B5563] dark:text-[#D9D9D9]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-[#FCFCFC] py-20 dark:bg-[#022F1F]">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-16 text-center">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-[#009B77] dark:text-[#D9D9D9]">
              Success Stories
            </p>
            <h2 className="text-3xl font-bold md:text-5xl">
              What Our Users Say
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {testimonials.map((item, index) => (
              <div
                key={item.name}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-8 shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421]"
              >
                <div className="mb-4 text-[#F59E0B]">★★★★★</div>
                <p className="mb-6 leading-relaxed italic text-[#4B5563] dark:text-[#D9D9D9]">
                  &quot;{item.quote}&quot;
                </p>
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full font-bold text-white ${index === 1 ? "bg-[#014421]" : "bg-[#009B77]"}`}>
                    {item.initial}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{item.name}</p>
                    <p className="text-xs text-[#4B5563] dark:text-[#D9D9D9]">
                      {item.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-[#014421] to-[#009B77] py-20">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="mb-6 text-3xl font-bold text-white md:text-5xl">
            Ready to Find Your Next Opportunity?
          </h2>
          <p className="mb-8 text-lg text-[#D9D9D9]">
            Join thousands of candidates and employers already using TalentLink.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="/signup" className="rounded-lg bg-white px-8 py-3 font-semibold text-[#009B77] transition-colors hover:bg-[#D9D9D9]">
              Get Started Free
            </a>
            <Link href="/jobs" className="rounded-lg border-2 border-white px-8 py-3 font-semibold text-white transition-colors hover:bg-white hover:text-[#009B77]">
              Browse Jobs
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-b from-[#014421] to-[#022F1F] pt-16 pb-8 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 grid gap-12 text-center md:grid-cols-4 md:text-left">
            <div className="flex flex-col items-center md:items-start">
              <div className="mb-4">
                <Logo footer />
              </div>
              <p className="mb-6 text-sm leading-relaxed text-[#D9D9D9]">
                Where talent owners and talent finders meet. Building careers
                and companies, one connection at a time.
              </p>

              <div className="flex justify-center gap-3 md:justify-start">
                <a
                  href="https://wa.me/2349035987982"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat with us on WhatsApp"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 transition-colors hover:bg-[#25D366]"
                >
                    <img
                      src="/images/whatsapp.png"
                      alt="WhatsApp icon"
                      aria-hidden="true"
                      className="h-5 w-5"
                    />
                </a>
              </div>

            </div>

            <div>
              <h4 className="mb-6 font-bold">For Candidates</h4>
              <ul className="flex flex-col gap-3 text-sm text-[#D9D9D9]">
                <li><Link href="/jobs" className="hover:text-[#009B77]">Browse Jobs</Link></li>
                <li><a href="/signup" className="hover:text-[#009B77]">Create Profile</a></li>
                <li><a href="/dashboard/applications" className="hover:text-[#009B77]">My Applications</a></li>
                <li><a href="/connections" className="hover:text-[#009B77]">My Network</a></li>
                <li><a href="/dashboard" className="hover:text-[#009B77]">Dashboard</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-6 font-bold">For Employers</h4>
              <ul className="flex flex-col gap-3 text-sm text-[#D9D9D9]">
                <li><a href="/signup" className="hover:text-[#009B77]">Post a Job</a></li>
                <li><a href="/dashboard" className="hover:text-[#009B77]">Employer Dashboard</a></li>
                <li><a href="/dashboard/company" className="hover:text-[#009B77]">Company Profile</a></li>
                <li><a href="/connections" className="hover:text-[#009B77]">Find Talent</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-6 font-bold">Company</h4>
              <ul className="flex flex-col gap-3 text-sm text-[#D9D9D9]">
                <li>
                  <a href="/about" className="hover:text-[#009B77]">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="/privacy" className="hover:text-[#009B77]">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="/terms" className="hover:text-[#009B77]">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="/contact" className="hover:text-[#009B77]">
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-center text-sm text-[#D9D9D9] md:flex-row md:text-left">
            <p>© 2026 TalentLink. All rights reserved.</p>
            <p>Built with ❤️ for African talent</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
