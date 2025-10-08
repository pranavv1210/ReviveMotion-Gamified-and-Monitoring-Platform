

// 'use client';
// import { useEffect, useState } from 'react';

// export default function LandingPage() {
//   const [stylesLoaded, setStylesLoaded] = useState(false);

//   useEffect(() => {
//     // Function to load external scripts and stylesheets
//     const loadAssets = () => {
//       // Load Google Fonts
//       if (!document.querySelector('link[href*="fonts.googleapis.com"]')) {
//         const fontLink = document.createElement('link');
//         fontLink.rel = 'stylesheet';
//         fontLink.href = 'https://fonts.googleapis.com/css2?display=swap&family=Inter%3Awght%40400%3B500%3B700%3B900&family=Noto+Sans%3Awght%40400%3B500%3B700%3B900';
//         document.head.appendChild(fontLink);
//       }

//       // Load Tailwind CSS
//       if (document.querySelector('script[src*="tailwindcss.com"]')) {
//           setStylesLoaded(true);
//       } else {
//         const tailwindScript = document.createElement('script');
//         tailwindScript.src = 'https://cdn.tailwindcss.com?plugins=forms,container-queries';
//         tailwindScript.onload = () => setStylesLoaded(true);
//         document.head.appendChild(tailwindScript);
//       }
//     };
    
//     loadAssets();
//   }, []);

//   if (!stylesLoaded) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-[#f8fafb]">
//         <div style={{ borderTopColor: 'transparent' }} className="w-16 h-16 border-4 border-blue-600 border-solid rounded-full animate-spin"></div>
//       </div>
//     );
//   }

//   return (
//     <>
//       <style>{`
//         body {
//           font-family: 'Inter', 'Noto Sans', sans-serif;
//           background-color: #f8fafb;
//         }
//       `}</style>
//       <div className="relative flex h-auto min-h-screen w-full flex-col bg-[#f8fafb] overflow-x-hidden">
//         <div className="layout-container flex h-full grow flex-col">
//           <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#e8edf3] px-10 py-3">
//             <div className="flex items-center gap-4 text-[#0e141b]">
//               <div className="w-6 h-6 text-blue-600">
//                 <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
//                   <path d="M4 4H17.3334V17.3334H30.6666V30.6666H44V44H4V4Z" fill="currentColor"></path>
//                 </svg>
//               </div>
//               <h2 className="text-[#0e141b] text-lg font-bold leading-tight tracking-[-0.015em]">ReviveMotion</h2>
//             </div>
//             <div className="flex flex-1 justify-end items-center gap-8">
//               <div className="hidden md:flex items-center gap-9">
//                 <a className="text-[#0e141b] text-sm font-medium leading-normal" href="#about">About Us</a>
//                 <a className="text-[#0e141b] text-sm font-medium leading-normal" href="#features">Features</a>
//                 <a className="text-[#0e141b] text-sm font-medium leading-normal" href="#faq">Contact</a>
//               </div>
//               <a href="/login" className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-[#4696e7] text-[#f8fafb] text-sm font-bold leading-normal tracking-[0.015em]">
//                   <span className="truncate">Get Started</span>
//               </a>
//             </div>
//           </header>

//           <main className="px-4 sm:px-10 md:px-20 lg:px-40 flex flex-1 justify-center py-5">
//             <div className="layout-content-container flex flex-col max-w-[960px] flex-1">
//               <div
//                 className="flex min-h-[480px] flex-col gap-8 rounded-lg items-center justify-center p-4 text-center bg-cover bg-center"
//                 style={{ backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.4) 100%), url("https://lh3.googleusercontent.com/aida-public/AB6AXuCx9nrXI21agpNKQNZQq4YfNWVfVBLs5J7m7313BzhQlSrn-xlrM6pd5BW6U7LcwZgN__Zr6trxZxyqgtg8FuzLAACxYjebVCsB2F-7bkgrnKMbmlaCMgV2fs2ga09xaAaLLZxBxD6aPA77Nc5_Of8ZhievTnzfPwX7TPqIOTjcU2kyCP5Dn3xY5tti6w-CePBxeGvYYk0Aiu5BgXaIsKNJdfXeFhFoPtyutZG6FXin9eXZXNjyb8JguulXcdfjVhE7EqckjdanIiw")' }}
//               >
//                 <div className="flex flex-col gap-2">
//                   <h1 className="text-white text-4xl md:text-5xl font-black leading-tight tracking-[-0.033em]">
//                     ReviveMotion: Empowering Cancer Recovery
//                   </h1>
//                   <h2 className="text-white text-base md:text-lg font-normal leading-normal">
//                     AI-driven rehab with gamified exercises
//                   </h2>
//                 </div>
//                 <a href="/login" className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-[#4696e7] text-[#f8fafb] text-base font-bold leading-normal tracking-[0.015em]">
//                   <span className="truncate">Get Started</span>
//                 </a>
//               </div>

//               <section id="about" className="py-10">
//                   <h2 className="text-[#0e141b] text-3xl font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5">About Us</h2>
//                   <p className="text-[#0e141b] text-base font-normal leading-normal pb-3 pt-1 px-4">
//                     ReviveMotion is dedicated to enhancing cancer recovery through innovative technology. Our mission is to provide personalized, engaging rehabilitation tools that empower patients and support clinicians in achieving better outcomes.
//                   </p>
//                   <h2 className="text-[#0e141b] text-3xl font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5">How It Works</h2>
//                   <p className="text-[#0e141b] text-base font-normal leading-normal pb-3 pt-1 px-4">
//                     ReviveMotion integrates AI-driven exercise tracking with gamified cognitive games to create a comprehensive recovery program. Patients receive personalized exercise plans and engage in interactive games, while clinicians gain insights through real-time progress tracking and data analytics to optimize treatment strategies.
//                   </p>
//               </section>
              
//               <section id="features" className="flex flex-col gap-10 px-4 py-10">
//                 <div className="flex flex-col gap-4">
//                   <h1 className="text-[#0e141b] tracking-light text-4xl font-black leading-tight max-w-[720px]">
//                     Features
//                   </h1>
//                   <p className="text-[#0e141b] text-base font-normal leading-normal max-w-[720px]">Explore the key features of ReviveMotion that support your recovery journey.</p>
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                   {/* Feature 1 */}
//                   <div className="flex flex-1 gap-3 rounded-lg border border-[#d0dbe6] bg-white p-4 flex-col">
//                     <div className="text-[#0e141b] w-6 h-6">
//                       <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 256 256"><path d="M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0v94.37L90.73,98a8,8,0,0,1,10.07-.38l58.81,44.11L218.73,90a8,8,0,1,1,10.54,12l-64,56a8,8,0,0,1-10.07.38L96.39,114.29,40,163.63V200H224A8,8,0,0,1,232,208Z"></path></svg>
//                     </div>
//                     <div className="flex flex-col gap-1">
//                       <h2 className="text-[#0e141b] text-base font-bold leading-tight">Real-time exercise tracking</h2>
//                       <p className="text-[#4f7396] text-sm font-normal leading-normal">Track your progress with real-time feedback on your exercises.</p>
//                     </div>
//                   </div>
//                   {/* Feature 2 */}
//                   <div className="flex flex-1 gap-3 rounded-lg border border-[#d0dbe6] bg-white p-4 flex-col">
//                     <div className="text-[#0e141b] w-6 h-6">
//                       <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 256 256"><path d="M248,124a56.11,56.11,0,0,0-32-50.61V72a48,48,0,0,0-88-26.49A48,48,0,0,0,40,72v1.39a56,56,0,0,0,0,101.2V176a48,48,0,0,0,88,26.49A48,48,0,0,0,216,176v-1.41A56.09,56.09,0,0,0,248,124ZM88,208a32,32,0,0,1-31.81-28.56A55.87,55.87,0,0,0,64,180h8a8,8,0,0,0,0-16H64A40,40,0,0,1,50.67,86.27,8,8,0,0,0,56,78.73V72a32,32,0,0,1,64,0v68.26A47.8,47.8,0,0,0,88,128a8,8,0,0,0,0,16,32,32,0,0,1,0,64Zm104-44h-8a8,8,0,0,0,0,16h8a55.87,55.87,0,0,0,7.81-.56A32,32,0,1,1,168,144a8,8,0,0,0,0-16,47.8,47.8,0,0,0-32,12.26V72a32,32,0,0,1,64,0v6.73a8,8,0,0,0,5.33,7.54A40,40,0,0,1,192,164Zm16-52a8,8,0,0,1-8,8h-4a36,36,0,0,1-36-36V80a8,8,0,0,1,16,0v4a20,20,0,0,0,20,20h4A8,8,0,0,1,208,112ZM60,120H56a8,8,0,0,1,0-16h4A20,20,0,0,0,80,84V80a8,8,0,0,1,16,0v4A36,36,0,0,1,60,120Z"></path></svg>
//                     </div>
//                     <div className="flex flex-col gap-1">
//                       <h2 className="text-[#0e141b] text-base font-bold leading-tight">Cognitive games</h2>
//                       <p className="text-[#4f7396] text-sm font-normal leading-normal">Engage in cognitive games designed to improve mental acuity.</p>
//                     </div>
//                   </div>
//                   {/* Feature 3 */}
//                   <div className="flex flex-1 gap-3 rounded-lg border border-[#d0dbe6] bg-white p-4 flex-col">
//                     <div className="text-[#0e141b] w-6 h-6">
//                       <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 256 256"><path d="M216,40H136V24a8,8,0,0,0-16,0V40H40A16,16,0,0,0,24,56V176a16,16,0,0,0,16,16H79.36L57.75,219a8,8,0,0,0,12.5,10l29.59-37h56.32l29.59,37a8,8,0,1,0,12.5-10l-21.61-27H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,136H40V56H216V176ZM104,120v24a8,8,0,0,1-16,0V120a8,8,0,0,1,16,0Zm32-16v40a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm32-16v56a8,8,0,0,1-16,0V88a8,8,0,0,1,16,0Z"></path></svg>
//                     </div>
//                     <div className="flex flex-col gap-1">
//                       <h2 className="text-[#0e141b] text-base font-bold leading-tight">Clinician insights</h2>
//                       <p className="text-[#4f7396] text-sm font-normal leading-normal">Gain valuable insights from clinicians to optimize your recovery plan.</p>
//                     </div>
//                   </div>
//                 </div>
//               </section>

//               <section id="faq" className="flex flex-col p-4 gap-3">
//                   <h2 className="text-[#0e141b] text-3xl font-bold leading-tight tracking-[-0.015em] pb-3 pt-5">Frequently Asked Questions</h2>
//                   <details className="flex flex-col rounded-lg border border-[#d0dbe6] bg-white px-[15px] py-[7px] group" open>
//                     <summary className="flex cursor-pointer items-center justify-between gap-6 py-2">
//                       <p className="text-[#0e141b] text-sm font-medium leading-normal">What is ReviveMotion?</p>
//                       <div className="text-[#0e141b] group-open:rotate-180 transition-transform w-5 h-5">
//                         <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 256 256"><path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z"></path></svg>
//                       </div>
//                     </summary>
//                     <p className="text-[#4f7396] text-sm font-normal leading-normal pb-2">ReviveMotion is an AI-driven rehabilitation platform designed to support cancer patients in their recovery journey. It combines personalized exercise plans with gamified cognitive games to enhance physical and mental well-being.</p>
//                   </details>
//                   {/* Add more details blocks for other FAQs as needed */}
//               </section>

//               <div className="flex justify-center py-10">
//                 <div className="flex w-full gap-3 flex-wrap px-4 max-w-[480px] justify-center">
//                   <a href="/login" className="flex-grow w-full flex items-center justify-center rounded-lg h-12 px-5 bg-[#4696e7] text-[#f8fafb] text-base font-bold leading-normal tracking-[0.015em]">
//                     <span className="truncate">Patient Login</span>
//                   </a>
//                   <a href="/login" className="flex-grow w-full flex items-center justify-center rounded-lg h-12 px-5 bg-[#e8edf3] text-[#0e141b] text-base font-bold leading-normal tracking-[0.015em]">
//                     <span className="truncate">Clinician Login</span>
//                   </a>
//                 </div>
//               </div>
//             </div>
//           </main>
//           <footer className="flex justify-center">
//             <div className="flex max-w-[960px] flex-1 flex-col">
//               <footer className="flex flex-col gap-6 px-5 py-10 text-center">
//                 <p className="text-[#4f7396] text-base font-normal leading-normal">© 2025 ReviveMotion</p>
//               </footer>
//             </div>
//           </footer>
//         </div>
//       </div>
//     </>
//   );
// }

'use client';
import { useEffect, useState } from 'react';

export default function LandingPage() {
  const [stylesLoaded, setStylesLoaded] = useState(false);

  useEffect(() => {
    // Function to load external scripts and stylesheets
    const loadAssets = () => {
      // Load Google Fonts
      if (!document.querySelector('link[href*="fonts.googleapis.com"]')) {
        const fontLink = document.createElement('link');
        fontLink.rel = 'stylesheet';
        fontLink.href = 'https://fonts.googleapis.com/css2?display=swap&family=Inter%3Awght%40400%3B500%3B700%3B900&family=Noto+Sans%3Awght%40400%3B500%3B700%3B900';
        document.head.appendChild(fontLink);
      }

      // Load Tailwind CSS
      if (document.querySelector('script[src*="tailwindcss.com"]')) {
          setStylesLoaded(true);
      } else {
        const tailwindScript = document.createElement('script');
        tailwindScript.src = 'https://cdn.tailwindcss.com?plugins=forms,container-queries';
        tailwindScript.onload = () => setStylesLoaded(true);
        document.head.appendChild(tailwindScript);
      }
    };
    
    loadAssets();
  }, []);

  if (!stylesLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8fafb]">
        <div style={{ borderTopColor: 'transparent' }} className="w-16 h-16 border-4 border-blue-600 border-solid rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        body {
          font-family: 'Inter', 'Noto Sans', sans-serif;
          background-color: #f8fafb;
        }
      `}</style>
      <div className="relative flex h-auto min-h-screen w-full flex-col bg-[#f8fafb] overflow-x-hidden">
        <div className="layout-container flex h-full grow flex-col">
          <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#e8edf3] px-10 py-3">
            <div className="flex items-center gap-4 text-[#0e141b]">
              <div className="w-6 h-6 text-blue-600">
                <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 4H17.3334V17.3334H30.6666V30.6666H44V44H4V4Z" fill="currentColor"></path>
                </svg>
              </div>
              <h2 className="text-[#0e141b] text-lg font-bold leading-tight tracking-[-0.015em]">ReviveMotion</h2>
            </div>
            <div className="flex flex-1 justify-end items-center gap-8">
              <div className="hidden md:flex items-center gap-9">
                <a className="text-[#0e141b] text-sm font-medium leading-normal" href="#about">About Us</a>
                <a className="text-[#0e141b] text-sm font-medium leading-normal" href="#features">Features</a>
                <a className="text-[#0e141b] text-sm font-medium leading-normal" href="#faq">Contact</a>
              </div>
              <a href="/login" className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-[#4696e7] text-[#f8fafb] text-sm font-bold leading-normal tracking-[0.015em]">
                  <span className="truncate">Get Started</span>
              </a>
            </div>
          </header>

          <main className="px-4 sm:px-10 md:px-20 lg:px-40 flex flex-1 justify-center py-5">
            <div className="layout-content-container flex flex-col max-w-[960px] flex-1">
              <div
                className="flex min-h-[480px] flex-col gap-8 rounded-lg items-center justify-center p-4 text-center bg-cover bg-center"
                style={{ backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.4) 100%), url("https://lh3.googleusercontent.com/aida-public/AB6AXuCx9nrXI21agpNKQNZQq4YfNWVfVBLs5J7m7313BzhQlSrn-xlrM6pd5BW6U7LcwZgN__Zr6trxZxyqgtg8FuzLAACxYjebVCsB2F-7bkgrnKMbmlaCMgV2fs2ga09xaAaLLZxBxD6aPA77Nc5_Of8ZhievTnzfPwX7TPqIOTjcU2kyCP5Dn3xY5tti6w-CePBxeGvYYk0Aiu5BgXaIsKNJdfXeFhFoPtyutZG6FXin9eXZXNjyb8JguulXcdfjVhE7EqckjdanIiw")' }}
              >
                <div className="flex flex-col gap-2">
                  <h1 className="text-white text-4xl md:text-5xl font-black leading-tight tracking-[-0.033em]">
                    ReviveMotion: Empowering Cancer Recovery
                  </h1>
                  <h2 className="text-white text-base md:text-lg font-normal leading-normal">
                    AI-driven rehab with gamified exercises
                  </h2>
                </div>
                <a href="/login" className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-[#4696e7] text-[#f8fafb] text-base font-bold leading-normal tracking-[0.015em]">
                  <span className="truncate">Get Started</span>
                </a>
              </div>

              <section id="about" className="py-10">
                  <h2 className="text-[#0e141b] text-3xl font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5">About Us</h2>
                  <p className="text-[#0e141b] text-base font-normal leading-normal pb-3 pt-1 px-4">
                    ReviveMotion is dedicated to enhancing cancer recovery through innovative technology. Our mission is to provide personalized, engaging rehabilitation tools that empower patients and support clinicians in achieving better outcomes.
                  </p>
                  <h2 className="text-[#0e141b] text-3xl font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5">How It Works</h2>
                  <p className="text-[#0e141b] text-base font-normal leading-normal pb-3 pt-1 px-4">
                    ReviveMotion integrates AI-driven exercise tracking with gamified cognitive games to create a comprehensive recovery program. Patients receive personalized exercise plans and engage in interactive games, while clinicians gain insights through real-time progress tracking and data analytics to optimize treatment strategies.
                  </p>
              </section>
              
              <section id="features" className="flex flex-col gap-10 px-4 py-10">
                <div className="flex flex-col gap-4">
                  <h1 className="text-[#0e141b] tracking-light text-4xl font-black leading-tight max-w-[720px]">
                    Features
                  </h1>
                  <p className="text-[#0e141b] text-base font-normal leading-normal max-w-[720px]">Explore the key features of ReviveMotion that support your recovery journey.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Feature 1 */}
                  <div className="flex flex-1 gap-3 rounded-lg border border-[#d0dbe6] bg-white p-4 flex-col">
                    <div className="text-[#0e141b] w-6 h-6">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 256 256"><path d="M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0v94.37L90.73,98a8,8,0,0,1,10.07-.38l58.81,44.11L218.73,90a8,8,0,1,1,10.54,12l-64,56a8,8,0,0,1-10.07.38L96.39,114.29,40,163.63V200H224A8,8,0,0,1,232,208Z"></path></svg>
                    </div>
                    <div className="flex flex-col gap-1">
                      <h2 className="text-[#0e141b] text-base font-bold leading-tight">Real-time exercise tracking</h2>
                      <p className="text-[#4f7396] text-sm font-normal leading-normal">Track your progress with real-time feedback on your exercises.</p>
                    </div>
                  </div>
                  {/* Feature 2 */}
                  <div className="flex flex-1 gap-3 rounded-lg border border-[#d0dbe6] bg-white p-4 flex-col">
                    <div className="text-[#0e141b] w-6 h-6">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 256 256"><path d="M248,124a56.11,56.11,0,0,0-32-50.61V72a48,48,0,0,0-88-26.49A48,48,0,0,0,40,72v1.39a56,56,0,0,0,0,101.2V176a48,48,0,0,0,88,26.49A48,48,0,0,0,216,176v-1.41A56.09,56.09,0,0,0,248,124ZM88,208a32,32,0,0,1-31.81-28.56A55.87,55.87,0,0,0,64,180h8a8,8,0,0,0,0-16H64A40,40,0,0,1,50.67,86.27,8,8,0,0,0,56,78.73V72a32,32,0,0,1,64,0v68.26A47.8,47.8,0,0,0,88,128a8,8,0,0,0,0,16,32,32,0,0,1,0,64Zm104-44h-8a8,8,0,0,0,0,16h8a55.87,55.87,0,0,0,7.81-.56A32,32,0,1,1,168,144a8,8,0,0,0,0-16,47.8,47.8,0,0,0-32,12.26V72a32,32,0,0,1,64,0v6.73a8,8,0,0,0,5.33,7.54A40,40,0,0,1,192,164Zm16-52a8,8,0,0,1-8,8h-4a36,36,0,0,1-36-36V80a8,8,0,0,1,16,0v4a20,20,0,0,0,20,20h4A8,8,0,0,1,208,112ZM60,120H56a8,8,0,0,1,0-16h4A20,20,0,0,0,80,84V80a8,8,0,0,1,16,0v4A36,36,0,0,1,60,120Z"></path></svg>
                    </div>
                    <div className="flex flex-col gap-1">
                      <h2 className="text-[#0e141b] text-base font-bold leading-tight">Cognitive games</h2>
                      <p className="text-[#4f7396] text-sm font-normal leading-normal">Engage in cognitive games designed to improve mental acuity.</p>
                    </div>
                  </div>
                  {/* Feature 3 */}
                  <div className="flex flex-1 gap-3 rounded-lg border border-[#d0dbe6] bg-white p-4 flex-col">
                    <div className="text-[#0e141b] w-6 h-6">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 256 256"><path d="M216,40H136V24a8,8,0,0,0-16,0V40H40A16,16,0,0,0,24,56V176a16,16,0,0,0,16,16H79.36L57.75,219a8,8,0,0,0,12.5,10l29.59-37h56.32l29.59,37a8,8,0,1,0,12.5-10l-21.61-27H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,136H40V56H216V176ZM104,120v24a8,8,0,0,1-16,0V120a8,8,0,0,1,16,0Zm32-16v40a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm32-16v56a8,8,0,0,1-16,0V88a8,8,0,0,1,16,0Z"></path></svg>
                    </div>
                    <div className="flex flex-col gap-1">
                      <h2 className="text-[#0e141b] text-base font-bold leading-tight">Clinician insights</h2>
                      <p className="text-[#4f7396] text-sm font-normal leading-normal">Gain valuable insights from clinicians to optimize your recovery plan.</p>
                    </div>
                  </div>
                </div>
              </section>

              <section id="faq" className="flex flex-col p-4 gap-3">
                  <h2 className="text-[#0e141b] text-3xl font-bold leading-tight tracking-[-0.015em] pb-3 pt-5">Frequently Asked Questions</h2>
                  <details className="flex flex-col rounded-lg border border-[#d0dbe6] bg-white px-[15px] py-[7px] group" open>
                    <summary className="flex cursor-pointer items-center justify-between gap-6 py-2">
                      <p className="text-[#0e141b] text-sm font-medium leading-normal">What is ReviveMotion?</p>
                      <div className="text-[#0e141b] group-open:rotate-180 transition-transform w-5 h-5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 256 256"><path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z"></path></svg>
                      </div>
                    </summary>
                    <p className="text-[#4f7396] text-sm font-normal leading-normal pb-2">ReviveMotion is an AI-driven rehabilitation platform designed to support cancer patients in their recovery journey. It combines personalized exercise plans with gamified cognitive games to enhance physical and mental well-being.</p>
                  </details>
                  {/* Add more details blocks for other FAQs as needed */}
              </section>

              
            </div>
          </main>
          <footer className="flex justify-center">
            <div className="flex max-w-[960px] flex-1 flex-col">
              <footer className="flex flex-col gap-6 px-5 py-10 text-center">
                <p className="text-[#4f7396] text-base font-normal leading-normal">© 2025 ReviveMotion</p>
              </footer>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}

