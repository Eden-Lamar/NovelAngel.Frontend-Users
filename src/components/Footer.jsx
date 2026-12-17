import { Link } from 'react-router-dom';
import { FaFacebook, FaInstagram, FaDiscord, FaReddit } from 'react-icons/fa';
import { FaSquareXTwitter } from "react-icons/fa6";
// import logo from '../assets/logo.png';
import { useAuth } from "../context/useAuth";


function Footer() {
  const { isAuthenticated } = useAuth();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-gradient-to-br from-[#1a1b23] via-[#0f1419] dark:via-[gray-700] to-[#1a1b23] text-gray-300 pb-8 mt-10 ">
      {/* Decorative top border */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      
      {/* Floating glow effects */}
      {/* <div className="absolute top-0 left-1/4 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" /> */}

      <div className="container mx-auto px-10 relative z-10">
        <div className="md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-12 mb-0 md:mb-12">
          
          {/* Brand Section */}
          <div className="md:space-y-4">
            <Link to="/" className="flex items-center justify-center md:justify-normal gap-2 group">
              <img
                src="https://novel-angel.s3.sa-east-1.amazonaws.com/novelangelNewLogoCompressedNB.png"
                alt="Novel Angel Logo"
                className="h-24 w-auto group-hover:scale-110 transition-transform duration-300"
              />
              {/* <span className="text-3xl font-bold font-vibes text-transparent bg-clip-text bg-gradient-to-r from-gold to-cyan-500 px-1">
                Novel Angel
              </span> */}
            </Link>
            {/* <p className="text-sm text-gray-400 leading-relaxed">
              Discover captivating Asian novels translated into English. 
              Your gateway to stories from China, Japan, and Korea.
            </p> */}
            {/* Social Links */}
            <div className="hidden md:flex gap-4 pt-2">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-gray-800 hover:bg-cyan-500/30 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-md hover:shadow-cyan-500/50"
              >
                <FaSquareXTwitter className="text-lg" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-gray-800 hover:bg-cyan-500/30 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-cyan-500/50"
              >
                <FaFacebook className="text-lg" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-gray-800 hover:bg-cyan-500/30 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-md hover:shadow-cyan-500/50"
              >
                <FaInstagram className="text-lg" />
              </a>
              <a
                href="https://discord.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-gray-800 hover:bg-cyan-500/30 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-md hover:shadow-cyan-500/50"
              >
                <FaDiscord className="text-lg" />
              </a>
              <a
                href="https://reddit.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-gray-800 hover:bg-cyan-500/30 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-md hover:shadow-cyan-500/50"
              >
                <FaReddit className="text-lg" />
              </a>
            </div>
          </div>

          {/* Explore Section */}
          <div className='mt-6 flex col-span-3 gap-56'>
              <div className='hidden md:block'>
                <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-gradient-to-b from-gold to-cyan-500 rounded-full" />
                  Explore
                </h3>
                <ul className="space-y-3">
                  <li>
                    <Link to="/novels" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                      Browse Novels
                    </Link>
                  </li>
                  <li>
                    <Link to="/genres" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                      Genres
                    </Link>
                  </li>
                  {
                    isAuthenticated && (
                      <li>
                        <Link to="/library" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                          <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                          My Library
                        </Link>
                      </li> 
                    )
                  }
                </ul>
              </div>

              {/* Categories Section */}
              <div className='hidden md:block'>
                <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-gradient-to-b from-gold to-cyan-500 rounded-full" />
                  Categories
                </h3>
                <ul className="space-y-3">
                  <li>
                    <Link to="/novels?category=BL" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                      BL Novels
                    </Link>
                  </li>
                  <li>
                    <Link to="/novels?category=GL" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                      GL Novels
                    </Link>
                  </li>
                  <li>
                    <Link to="/novels?category=BG" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                      BG Novels
                    </Link>
                  </li>
                  <li>
                    <Link to="/novels?category=No+CP" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                      No CP Novels
                    </Link>
                  </li>
                  
                </ul>
              </div>

              {/* Support Section */}
              <div className='hidden md:block'>
                <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-gradient-to-b from-gold to-cyan-500 rounded-full" />
                  Support
                </h3>
                <ul className="space-y-3">
                  {/* <li>
                    <Link to="#" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                      About Us
                    </Link>
                  </li> */}
                  <li>
                    <Link to="/contact-us" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                      Contact Us
                    </Link>
                  </li>
                  {/* <li>
                    <Link to="#" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                      FAQ
                    </Link>
                  </li> */}
                  <li>
                    <Link to="/privacy" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link to="/terms" className="text-sm hover:text-gold transition-colors duration-300 flex items-center gap-2 group">
                      <span className="w-0 group-hover:w-2 h-0.5 bg-gold transition-all duration-300" />
                      Terms & Conditions
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

          </div>

        {/* Newsletter Section */}
        {/* <div className="border-t border-gray-700 pt-8 pb-8">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <h3 className="text-xl font-bold text-white">Stay Updated</h3>
            <p className="text-sm text-gray-400">
              Subscribe to get notified about new chapters, releases, and exclusive content
            </p>
            <div className="flex gap-2 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 text-white placeholder-gray-500 transition-all duration-300"
              />
              <button className="px-6 py-2 bg-gradient-to-r from-gold to-amber-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-gold/50 hover:scale-105 transition-all duration-300">
                Subscribe
              </button>
            </div>
          </div>
        </div> */}

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            © {currentYear} Novel Angel. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <Link to="/privacy" className="hover:text-gold transition-colors duration-300">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-gold transition-colors duration-300">
              Terms
            </Link>
            <Link to="/contact-us" className="hover:text-gold transition-colors duration-300">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;