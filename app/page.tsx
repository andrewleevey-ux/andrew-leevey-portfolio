"use client";

import { useState } from "react";
import { ArrowRight, Users, Link as LinkIcon, Download } from "lucide-react";
import Image from "next/image";
import { Archivo_Black } from "next/font/google";
import { motion, useReducedMotion } from "framer-motion";
import CollaboratorCursor from "../components/CollaboratorCursor";
import GuestCursor from "../components/GuestCursor";
import DynamicYear from "../components/DynamicYear";
import CaseStudyModal from "../components/CaseStudyModal";
import ScrollSection from "../components/ScrollSection";
import AboutMeSection from "../components/AboutMeSection";
import HeroSection from "../components/HeroSection";

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
});

export default function Home() {
  const [activeCaseStudy, setActiveCaseStudy] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans text-lg leading-relaxed selection:bg-slate-200 dot-grid pb-24">
      <GuestCursor />
      <main className="w-full pb-24">
        {/* Hero Section */}
        <HeroSection hideCursor={Boolean(activeCaseStudy)} />

        <div className="max-w-5xl mx-auto px-6">
          {/* Scroll-Reveal About Me Section */}
          <AboutMeSection />

        {/* Lean Product Process Section */}
        <ScrollSection id="lean-process" className="py-24 md:py-32">
          <div className="flex flex-col items-center justify-center mb-12">
            <h2 className={`${archivoBlack.className} text-black text-5xl md:text-[80px] uppercase leading-none text-center w-full`}>My Lean Process</h2>
            <h3 className="text-slate-600 text-center mt-2 text-xl font-medium">Using the Double Diamond as a foundation, I combine continuous testing, rapid iteration, and responsible AI workflows to de-risk business decisions fast, while keeping human-centred design firmly at the core.</h3>
          </div>
          <div className="-mx-6 md:-mx-16 lg:-mx-32 relative overflow-visible">
            <Image
              src="/images/lean_process_DD_v2.png"
              alt="Lean Product Process Double Diamond"
              width={1920}
              height={1080}
              className="w-full h-auto"
            />
            {/* Turtle Rocket Sticker */}
            <Image
              src="/images/turtlerocket.svg"
              alt="Turtle Rocket Sticker"
              width={120}
              height={120}
              className="absolute top-1 lg:-top-6 right-8 md:-right-8 lg:-right-12 z-10 w-[70px] md:w-[120px] h-auto rotate-12 drop-shadow-[3px_5px_8px_rgba(0,0,0,0.15)]"
            />
          </div>
        </ScrollSection>

        {/* Deep Dive Section */}
        <ScrollSection id="case-studies" className="scroll-mt-28 max-w-6xl mx-auto py-24 md:py-32 relative">
          {!activeCaseStudy && <CollaboratorCursor
            name="Mike"
            role="Developer"
            color="#9823F8"
            pathCoordinates={{
              x: [0, -25, -25, 1105, 1105, 1100, 1100, -15],
              y: [0, 140, 140, 90, 90, 320, 320, 260],
            }}
            initialPosition={{ top: "15%", left: "-7rem" }}
            mobilePathCoordinates={{
              x: [0, 72, 72, 152, 152, 88, 88, 0],
              y: [0, 10, 10, 2, 2, 12, 12, 0],
            }}
            mobileInitialPosition={{ top: "1.25rem", left: "0.75rem" }}
            delay={2}
          />}
          <div className="relative flex items-center justify-center mb-12">
            {/* Decorative Coffee Cheers Sticker */}
            <motion.div
              aria-hidden="true"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.85 }}
              animate={shouldReduceMotion ? { opacity: 1, scale: 1 } : undefined}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 320, damping: 24, mass: 0.75 }
              }
              className="absolute bottom-[calc(100%+84px)] left-4 md:bottom-[104%] md:left-0 lg:bottom-[58%] lg:left-[clamp(-156px,calc(508px-50vw),-12px)] z-10 w-[clamp(88px,24vw,104px)] md:w-[clamp(76px,8.8vw,92px)] lg:w-[clamp(96px,8.5vw,132px)] will-change-transform"
            >
              <div className="transition-transform duration-200 hover:-translate-y-1 hover:scale-105 hover:-rotate-3 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 motion-reduce:hover:rotate-0">
                <Image
                  src="/images/coffeecheers.png"
                  alt=""
                  aria-hidden="true"
                  width={982}
                  height={982}
                  sizes="(max-width: 767px) 104px, (max-width: 1023px) 92px, 132px"
                  className="w-full h-auto max-w-none select-none pointer-events-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.08)]"
                />
              </div>
            </motion.div>
            <h2 className={`${archivoBlack.className} text-black text-5xl md:text-[80px] uppercase leading-none text-center w-full`}>Case Studies</h2>
          </div>
          <div className="flex flex-col gap-12">
            {/* Deep Dive Card 1 */}
            <div className="flex flex-col md:flex-row bg-white shadow-md border border-slate-200 rounded-3xl items-stretch overflow-hidden">
              <div className="w-full md:w-1/2 pt-8 pl-0 pb-0 flex">
                <div className="flex w-full h-full aspect-video min-h-[250px] overflow-hidden rounded-tr-3xl rounded-tl-none rounded-b-none">
                  <Image
                    src="/images/CRO_casestudy.jpg"
                    alt="CRO Case Study"
                    width={2400}
                    height={1350}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="w-full h-full min-h-[250px] object-cover"
                  />
                </div>
              </div>
              <div className="w-full md:w-1/2 flex flex-col justify-center items-start p-8 md:p-12">
                <h3 className="text-slate-900 mb-4" style={{ fontSize: '40px', fontWeight: 400, letterSpacing: '-0.03em', lineHeight: 1.15 }}>CRO & Strategic Product Vision</h3>
                <p className="text-slate-600 mb-6 flex-grow">
                  Aligning business objectives with user needs through comprehensive research, stakeholder workshops, and clear, actionable product roadmaps that drive growth.
                </p>
                <div className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer group" onClick={() => setActiveCaseStudy("checkout-delivery")}>
                  Read more <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </div>

            {/* Deep Dive Card 2 */}
            <div className="flex flex-col md:flex-row bg-white shadow-md border border-slate-200 rounded-3xl items-stretch overflow-hidden">
              <div className="w-full md:w-1/2 pt-8 pl-0 pb-0 flex">
                <div className="flex w-full h-full aspect-video min-h-[250px] overflow-hidden rounded-tr-3xl rounded-tl-none rounded-b-none">
                  <Image
                    src="/images/LPD_Basket.jpg"
                    alt="Data-Driven Design basket page redesign showcase"
                    width={2400}
                    height={1350}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="w-full h-full min-h-[250px] object-cover"
                  />
                </div>
              </div>
              <div className="w-full md:w-1/2 flex flex-col justify-center items-start p-8 md:p-12">
                <h3 className="text-slate-900 mb-4" style={{ fontSize: '40px', fontWeight: 400, letterSpacing: '-0.03em', lineHeight: 1.15 }}>Data-Driven Design</h3>
                <p className="text-slate-600 mb-6 flex-grow">
                  Utilizing analytics, A/B testing, and user feedback loops to continuously iterate and refine digital experiences, ensuring measurable improvements in conversion rates.
                </p>
                <div className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer group" onClick={() => setActiveCaseStudy("placeholder-2")}>
                  Read more <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </div>

            {/* Deep Dive Card 3 */}
            <div className="flex flex-col md:flex-row bg-white shadow-md border border-slate-200 rounded-3xl items-stretch overflow-hidden">
              <div className="w-full md:w-1/2 pt-8 pl-0 pb-0 flex">
                <div className="flex w-full h-full aspect-video min-h-[250px] overflow-hidden rounded-tr-3xl rounded-tl-none rounded-b-none">
                  <Image
                    src="/images/WTF_flow.jpg"
                    alt="Service Ecosystems end-to-end user flow diagram"
                    width={2400}
                    height={1350}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="w-full h-full min-h-[250px] object-cover"
                  />
                </div>
              </div>
              <div className="w-full md:w-1/2 flex flex-col justify-center items-start p-8 md:p-12">
                <h3 className="text-slate-900 mb-4" style={{ fontSize: '40px', fontWeight: 400, letterSpacing: '-0.03em', lineHeight: 1.15 }}>End to End Journey Mapping</h3>
                <p className="text-slate-600 mb-6 flex-grow">
                  Visualising the full customer journey to uncover core friction points, build cross-team alignment, and turn user insights into winning CRO experiments.
                </p>
                <div className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer group" onClick={() => setActiveCaseStudy("placeholder-3")}>
                  Read more <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </div>
          </div>
        </ScrollSection>

        {/* Testimonials Section */}
        <ScrollSection id="testimonials" className="relative py-24 md:py-32 z-40">
          {!activeCaseStudy && <CollaboratorCursor
            name="Lis"
            role="UX manager"
            color="#3b82f6"
            pathCoordinates={{
              x: [0, 50, 80, 40, -20, 0],
              y: [0, -30, 20, 60, 10, 0],
            }}
            initialPosition={{ top: "3rem", left: "-2rem" }}
            mobilePathCoordinates={{
              x: [0, 44, 92, 58, 16, 0],
              y: [0, -4, 8, 12, 2, 0],
            }}
            mobileInitialPosition={{ top: "1.125rem", left: "3rem" }}
            delay={2}
          />}
          <div className="flex items-center justify-center mb-12">
            <div className="relative inline-block w-full">
              <Image
                src="/images/look.svg"
                alt="Look Sticker"
                width={120}
                height={120}
                className="absolute -top-6 left-[-60px] md:left-[-160px] z-10 w-[70px] md:w-[120px] -rotate-12 drop-shadow-[2px_4px_6px_rgba(0,0,0,0.15)]"
              />
              <h2 className={`${archivoBlack.className} text-black text-5xl md:text-[80px] uppercase leading-none text-center w-full`}>What people say</h2>
            </div>
          </div>

          <div
            className="relative w-full overflow-hidden flex items-center py-4"
            style={{
              maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
              WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)'
            }}
          >
            <div className="flex w-max animate-marquee hover:[animation-play-state:paused] gap-8 pr-8">
              {/* Duplicate array of testimonials for infinite scroll effect */}
              {[1, 2].map((setIndex) => (
                <div key={setIndex} className="flex gap-8 items-stretch">
                  <div className="flex-shrink-0 w-96 bg-white p-8 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-white border border-slate-200 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                        <Users className="text-blue-500 w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">Suzanne Kenwright</div>
                        <div className="text-xs text-slate-500">Lead Product Manager | The Very Group</div>
                      </div>
                    </div>
                    <div className="border-b border-slate-100 mb-4"></div>
                    <p className="text-slate-600 italic leading-relaxed text-sm">
                      &quot;Andy&apos;s done a brilliant job on the lockers journey in checkout. His knowledge and support throughout have made a massive difference. As the journey evolved and new inputs came in, he took everything in his stride and thoughtfully incorporated the changes into scope without losing momentum. Thanks so much Andy, your contribution has been exceptional, as always.&quot;
                    </p>
                  </div>
                  <div className="flex-shrink-0 w-96 bg-white p-8 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-white border border-slate-200 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                        <Users className="text-blue-500 w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">Elisabeth Mancini</div>
                        <div className="text-xs text-slate-500">UX Manager | The Very Group</div>
                      </div>
                    </div>
                    <div className="border-b border-slate-100 mb-4"></div>
                    <p className="text-slate-600 italic leading-relaxed text-sm">
                      &quot;Thanks so much for your continued support on the Loyalty programme and its evolution. Your dedication, professionalism and thoughtful input have been invaluable in helping us shape the direction of the work and keep momentum moving forward. It&apos;s always a pleasure working with you.&quot;
                    </p>
                  </div>
                  <div className="flex-shrink-0 w-96 bg-white p-8 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-white border border-slate-200 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                        <Users className="text-blue-500 w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">Lee Somers</div>
                        <div className="text-xs text-slate-500">Lead Product Manager | The Very Group</div>
                      </div>
                    </div>
                    <div className="border-b border-slate-100 mb-4"></div>
                    <p className="text-slate-600 italic leading-relaxed text-sm">
                      &quot;Andy, I just wanted to recognise and thank you for the level of thought, detail and effort you&apos;ve put into designing the new Video Hero Fuse component for web and app. You&apos;ve left no stone unturned, deeply considering and balancing both customer and business needs, and managed to keep a huge group of stakeholders well informed and happy along the way. Fantastic work that&apos;s very much appreciated&quot;
                    </p>
                  </div>

                  <div className="flex-shrink-0 w-96 bg-white p-8 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-white border border-slate-200 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                        <Users className="text-blue-500 w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">Suzanne Kenwright</div>
                        <div className="text-xs text-slate-500">Lead Product Manager | The Very Group</div>
                      </div>
                    </div>
                    <div className="border-b border-slate-100 mb-4"></div>
                    <p className="text-slate-600 italic leading-relaxed text-sm">
                      &quot;Andy&apos;s done a brilliant job on the lockers journey in checkout. His knowledge and support throughout have made a massive difference. As the journey evolved and new inputs came in, he took everything in his stride and thoughtfully incorporated the changes into scope without losing momentum. Thanks so much Andy, your contribution has been exceptional, as always.&quot;
                    </p>
                  </div>
                  <div className="flex-shrink-0 w-96 bg-white p-8 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-white border border-slate-200 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                        <Users className="text-blue-500 w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">Elisabeth Mancini</div>
                        <div className="text-xs text-slate-500">UX Manager | The Very Group</div>
                      </div>
                    </div>
                    <div className="border-b border-slate-100 mb-4"></div>
                    <p className="text-slate-600 italic leading-relaxed text-sm">
                      &quot;Thanks so much for your continued support on the Loyalty programme and its evolution. Your dedication, professionalism and thoughtful input have been invaluable in helping us shape the direction of the work and keep momentum moving forward. It&apos;s always a pleasure working with you.&quot;
                    </p>
                  </div>
                  <div className="flex-shrink-0 w-96 bg-white p-8 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-white border border-slate-200 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                        <Users className="text-blue-500 w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">Lee Somers</div>
                        <div className="text-xs text-slate-500">Lead Product Manager | The Very Group</div>
                      </div>
                    </div>
                    <div className="border-b border-slate-100 mb-4"></div>
                    <p className="text-slate-600 italic leading-relaxed text-sm">
                      &quot;Andy, I just wanted to recognise and thank you for the level of thought, detail and effort you&apos;ve put into designing the new Video Hero Fuse component for web and app. You&apos;ve left no stone unturned, deeply considering and balancing both customer and business needs, and managed to keep a huge group of stakeholders well informed and happy along the way. Fantastic work that&apos;s very much appreciated&quot;
                    </p>
                  </div>

                </div>
              ))}
            </div>
          </div>
        </ScrollSection>


        {/* Experience Section */}
        <ScrollSection id="experience" className="scroll-mt-28 max-w-6xl mx-auto px-6 py-24 md:py-32">
          <div className="flex flex-col items-center justify-center mb-16">
            <h2 className={`${archivoBlack.className} text-black text-5xl md:text-[80px] uppercase leading-none text-center w-full`}>
              Experience
            </h2>
            <h3 className="text-slate-600 text-center mt-2 text-xl font-medium">
              My Road to UX designer & CRO specialist
            </h3>
          </div>

          <div className="relative">
            {/* Timeline Start Node */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0 w-4 h-4 rounded-full bg-slate-300 z-10"></div>

            {/* Vertical Spine */}
            <div className="absolute left-1/2 top-0 bottom-0 border-l-2 border-dashed border-slate-400 -translate-x-1/2"></div>

            <div className="flex flex-col gap-12 mt-8">
              {/* Block 1: Eurocamp */}
              <div className="flex flex-col md:flex-row items-center w-full">
                <div className="w-full md:w-1/2 pr-0 md:pr-12 flex justify-center md:justify-end mt-6 md:mt-0 order-2 md:order-none">
                  <div className="bg-green-100 p-6 rounded-md shadow-md rotate-1 w-11/12 max-w-[300px] md:w-auto md:max-w-sm">
                    <div className="font-bold text-slate-900 mb-1">2012 - 2014 | Web Designer</div>
                    <p className="text-slate-700 text-sm leading-relaxed">
                      Here I progressed from a Junior to a Mid-weight Web Designer, where my journey into web and UX design really started. I was able to work on multiple projects including a website and platform re-design. I made my mark here by creating a responsive email modular system. This (or the UX methodologies behind this), has made an appearance in every role I&apos;ve had since.
                    </p>
                  </div>
                </div>
                <div className="relative md:absolute left-auto md:left-1/2 transform-none md:-translate-x-1/2 w-[100px] h-[100px] rounded-full flex items-center justify-center border-4 border-white shadow-sm z-10 bg-[#78B92B] order-1 md:order-none">
                  <Image src="/images/1-eurocamp-logo.jpg" alt="Eurocamp Logo" width={70} height={70} className="object-contain rounded-full" />
                </div>
                <div className="hidden md:block w-1/2 pl-12"></div>
              </div>

              {/* Block 2: Love2shop */}
              <div className="flex flex-col md:flex-row-reverse items-center w-full">
                <div className="w-full md:w-1/2 pl-0 md:pl-12 flex justify-center md:justify-start mt-6 md:mt-0 order-2 md:order-none">
                  <div className="bg-blue-100 p-6 rounded-md shadow-md -rotate-2 w-11/12 max-w-[300px] md:w-auto md:max-w-sm">
                    <div className="font-bold text-slate-900 mb-1">2014 - 2016 | UX Designer</div>
                    <p className="text-slate-700 text-sm leading-relaxed">
                      Working under Parkgroup which housed love2shop, Park & HighStreet Vouchers gave me a lot of room to grow and refine my process. Here I was able to implement lean UX documentation and lead the redesign of both Park Savings and HighStreetVouchers&apos; websites. I performed in-house user testing and utilised testing programs like Hotjar and Optimizely.
                    </p>
                  </div>
                </div>
                <div className="relative md:absolute left-auto md:left-1/2 transform-none md:-translate-x-1/2 w-[100px] h-[100px] rounded-full flex items-center justify-center border-4 border-white shadow-sm z-10 bg-white order-1 md:order-none">
                  <Image src="/images/2-love2shop-logo.jpg" alt="Love2shop Logo" width={70} height={70} className="object-contain rounded-full" />
                </div>
                <div className="hidden md:block w-1/2 pr-12"></div>
              </div>

              {/* Block 3: Iceland */}
              <div className="flex flex-col md:flex-row items-center w-full">
                <div className="w-full md:w-1/2 pr-0 md:pr-12 flex justify-center md:justify-end mt-6 md:mt-0 order-2 md:order-none">
                  <div className="bg-red-100 p-6 rounded-md shadow-md rotate-2 w-11/12 max-w-[300px] md:w-auto md:max-w-sm">
                    <div className="font-bold text-slate-900 mb-1">2016 - 2020 | UXD & CRO manager</div>
                    <p className="text-slate-700 text-sm leading-relaxed">
                      During my time at Iceland I&apos;ve had the opportunity to work on the full redesign of their ecommerce site from start to finish. From there I was able to lead UX in a specific CRO scrum team that involved team process mapping, gaining actionable insight, UX documentation, wireframes and click prototype user testing. The success of this team was recognised in my promotion to CRO Product owner.
                    </p>
                  </div>
                </div>
                <div className="relative md:absolute left-auto md:left-1/2 transform-none md:-translate-x-1/2 w-[100px] h-[100px] rounded-full flex items-center justify-center border-4 border-white shadow-sm z-10 bg-[#D01F2F] order-1 md:order-none">
                  <Image src="/images/3-iceland-logo.jpg" alt="Iceland Logo" width={70} height={70} className="object-contain rounded-full" />
                </div>
                <div className="hidden md:block w-1/2 pl-12"></div>
              </div>

              {/* Block 4: The Very Group */}
              <div className="flex flex-col md:flex-row-reverse items-center w-full">
                <div className="w-full md:w-1/2 pl-0 md:pl-12 flex justify-center md:justify-start mt-6 md:mt-0 order-2 md:order-none">
                  <div className="bg-pink-100 p-6 rounded-md shadow-md -rotate-1 w-11/12 max-w-[300px] md:w-auto md:max-w-sm">
                    <div className="font-bold text-slate-900 mb-1">2020 - Present | Lead Product Designer</div>
                    <p className="text-slate-700 text-sm leading-relaxed">
                      Leading user experience and conversion rate optimization for a major UK e-commerce platform. My day-to-day involves driving design workflows and user research using Figma, Miro, ContentSquare, and Survicate, alongside facilitating UX alignments and workshop sessions. Beyond hands-on design, I manage and mentor a product designer on my squad, guiding their career progression and helping shape our team&apos;s overall design strategy and performance.
                    </p>
                  </div>
                </div>
                <div className="relative md:absolute left-auto md:left-1/2 transform-none md:-translate-x-1/2 w-[100px] h-[100px] rounded-full flex items-center justify-center text-white font-bold text-xs text-center border-4 border-white shadow-sm z-10 bg-[#DE007B] order-1 md:order-none">
                  The Very<br/>Group
                </div>
                <div className="hidden md:block w-1/2 pr-12"></div>
              </div>
            </div>

            {/* Block 5: The Final Node */}
            <div className="flex justify-center mt-12 relative z-10">
              <div className="bg-[#FFDD33] p-6 rounded shadow-md shadow-black/10 -rotate-3 text-center">
                <div className="font-bold text-slate-900">My next challenge?</div>
              </div>
            </div>
          </div>
        </ScrollSection>

        {/* About Me Section */}
        <ScrollSection id="contact" className="scroll-mt-28 max-w-6xl mx-auto py-24 md:py-32 relative">
          <div className="flex flex-col items-center justify-center mb-16">
            <h2 className={`${archivoBlack.className} text-black text-5xl md:text-[80px] uppercase leading-none text-center w-full`}>GET IN TOUCH</h2>
            <h3 className="text-lg text-slate-600 text-center mt-2">Always up for a good product challenge.</h3>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16 mt-8">
            <div className="w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden bg-slate-200 flex items-center justify-center shrink-0 border-4 border-white drop-shadow-md">
              <Image
                src="/images/profile.jpg"
                alt="Andy Leevey, Lead Product Designer"
                width={2316}
                height={3088}
                sizes="(max-width: 768px) 192px, 256px"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="w-full flex flex-col gap-6">
              <p className="text-slate-700 leading-relaxed">
                After 15+ years in digital product design, I still genuinely love what I do. Working in an industry that moves this fast is exciting, demanding, and never boring, and that&apos;s exactly what keeps me sharp. If you&apos;re looking for someone who brings user-first thinking, attention to detail, and real commercial value to your team, I&apos;d love to talk.
              </p>
              <div className="flex flex-wrap gap-4 mt-2">
                <a href="#" className="bg-[#0A66C2] text-white px-6 py-3 rounded-full font-medium flex items-center justify-center gap-2 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
                  <LinkIcon size={20} /> Get in touch
                </a>
                <a href="https://drive.google.com/" target="_blank" rel="noopener noreferrer" className="bg-white border-2 border-slate-200 text-slate-800 px-6 py-3 rounded-full font-medium flex items-center justify-center gap-2 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:bg-slate-50">
                  <Download size={20} /> Download CV
                </a>
              </div>
            </div>
          </div>
        </ScrollSection>
        <CaseStudyModal activeCaseStudy={activeCaseStudy} onClose={() => setActiveCaseStudy(null)} />
        </div>
      </main>

      <footer className="border-t border-slate-200 mt-20">
        <div className="max-w-5xl mx-auto px-6 py-8 flex items-center justify-center text-sm text-slate-500">
          <DynamicYear />
        </div>
      </footer>
    </div>
  );
}
