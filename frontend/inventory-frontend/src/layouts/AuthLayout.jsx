import React from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { fadeIn } from "../animations/variants";

const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-cyber-bg overflow-hidden select-none">
      {/* Cybersecurity animated elements */}
      <div className="absolute inset-0 z-0">
        {/* Glowing floating blobs */}
        <motion.div
          animate={{
            x: [0, 40, -20, 0],
            y: [0, -60, 40, 0],
            scale: [1, 1.1, 0.9, 1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-purple-600/10 blur-[100px]"
        />
        <motion.div
          animate={{
            x: [0, -30, 50, 0],
            y: [0, 50, -40, 0],
            scale: [1, 0.9, 1.1, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-cyan-600/10 blur-[120px]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(123,97,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(123,97,255,0.02)_1px,transparent_1px)] bg-[size:30px_30px]" />
      </div>

      {/* Auth Card Box Container */}
      <motion.div
        variants={fadeIn}
        initial="initial"
        animate="animate"
        exit="exit"
        className="w-full max-w-lg z-10 glass-panel rounded-2xl p-8 relative border border-purple-500/25 shadow-neon-purple shadow-2xl"
      >
        <div className="flex flex-col items-center justify-center mb-6">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-500 shadow-neon-purple mb-4">
            <Sparkles className="w-8 h-8 text-white animate-pulse" />
          </div>
          <h2 className="font-display font-black text-2xl tracking-widest text-white uppercase text-center">
            AUDZ AI INVENTORY
          </h2>
          <p className="text-xs text-cyan-400 font-semibold tracking-wider uppercase mt-1">
            INVENTORY AND STORE
          </p>
        </div>

        {children}
      </motion.div>
    </div>
  );
};

export default AuthLayout;
