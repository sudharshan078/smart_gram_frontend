/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        whatsapp: {
          green: "#25D366",
          darkGreen: "#128C7E",
          lightBg: "#F0F2F5",
          chatBg: "#E5DDD5",
          textPrimary: "#111B21",
          textSecondary: "#667781",
          sentMsgLight: "#DCF8C6",
          receivedMsgLight: "#FFFFFF",
          borderLight: "#E9EDEF",

          // Dark mode equivalents
          darkMainBg: "#111B21",
          darkSidebarBg: "#202C33",
          darkChatBg: "#0B141A",
          darkSentMsg: "#005C4B",
          darkReceivedMsg: "#202C33",
          darkTextPrimary: "#E9EDEF",
          darkTextSecondary: "#8696A0",
        }
      }
    },
  },
  plugins: [],
}
