"use client";

import { useState, useEffect } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { Monitor, Wifi, Crosshair, ChevronsRight, Play, ShieldAlert, CheckCircle2, Globe, Zap, Gamepad2, Cpu, Power as PowerIcon, RotateCcw, Search, X, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

const tabs = [
    { id: "windows", label: "Windows OS", icon: Monitor },
    { id: "network", label: "Network", icon: Wifi },
    { id: "ingame", label: "In-Game", icon: Crosshair },
    { id: "esports", label: "Competitive", icon: Gamepad2 },
    { id: "auto", label: "Automations", icon: Play },
];

const content: Record<string, { title: string, description: string, action: string, impact: string }[]> = {
    windows: [
        {
            title: "Power Plan Settings",
            description: "Ensure your CPU runs at maximum frequency constantly to reduce micro-stutters.",
            action: "Control Panel > Hardware and Sound > Power Options > High Performance (or Ultimate Performance).",
            impact: "High",
        },
        {
            title: "Disable Fullscreen Optimizations",
            description: "Can cause input lag in some older DX9/DX11 titles.",
            action: "Right click game .exe > Properties > Compatibility > Check 'Disable fullscreen optimizations'.",
            impact: "Medium",
        },
        {
            title: "Manage CPU Core Parking",
            description: "Prevents Windows from putting CPU cores to sleep, which causes micro-stutters when they wake up.",
            action: "Requires third-party tool like 'ParkControl' or Registry Edit to unhide options.",
            impact: "High",
        },
        {
            title: "Timer Resolution (Input Delay)",
            description: "Windows system timer default is 15.6ms. Lowering it improves input responsiveness.",
            action: "Use 'Intelligent Standby List Cleaner (ISLC)' to force 0.5ms timer resolution.",
            impact: "Medium",
        },
        {
            title: "Auto HDR (Windows 11)",
            description: "Adds HDR colors to older games. Can slightly impact performance but improves visuals.",
            action: "Settings > System > Display > HDR > Turn ON 'Auto HDR'.",
            impact: "Low",
        },
        {
            title: "Virtual Memory (Pagefile)",
            description: "Setting a static pagefile size prevents disk thrashing during intense gameplay.",
            action: "System Properties > Advanced > Performance > Settings > Advanced > Change > Set Custom size (e.g., 16384 MB).",
            impact: "Medium",
        },
        {
            title: "Windows Game Mode",
            description: "Prioritizes your game processes and pauses background activities.",
            action: "Settings > Gaming > Game Mode > Turn ON.",
            impact: "High",
        },
        {
            title: "Ultimate Performance Power Plan",
            description: "Hidden power plan for extreme workstations that eliminates micro-latencies.",
            action: "Open CMD as Admin > Run: powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61",
            impact: "High",
        },
        {
            title: "Disable Transparency Effects",
            description: "Reduces GPU load on the Desktop Window Manager (DWM).",
            action: "Settings > Personalization > Colors > Turn OFF 'Transparency effects'.",
            impact: "Medium",
        },
        {
            title: "Focus Settings (Notifications)",
            description: "Suppresses notifications that can cause CPU spikes or Alt-Tab issues.",
            action: "Settings > System > Focus > Ensure notifications don't interrupt your gameplay.",
            impact: "Medium",
        },
        {
            title: "Hardware-Accelerated GPU Scheduling (HAGS)",
            description: "Allows the GPU to manage its own memory, reducing CPU overhead and latency.",
            action: "Settings > System > Display > Graphics > Default graphics settings > Turn on HAGS (Requires Restart).",
            impact: "High",
        },
        {
            title: "Optimizations for Windowed Games (Win 11)",
            description: "Improves latency for games running in Windowed or Borderless Windowed mode using Flip Model.",
            action: "Settings > System > Display > Graphics > Default graphics settings > Turn on 'Optimizations for windowed games'.",
            impact: "High",
        },
        {
            title: "Disable VBS / Core Isolation",
            description: "Virtualization-based security can cause significant FPS drops in competitive games.",
            action: "Settings > Privacy & Security > Windows Security > Device security > Core isolation details > Turn Off 'Memory integrity' (Requires Restart).",
            impact: "Critical",
        },
        {
            title: "Mouse Acceleration (Enhance Pointer Precision)",
            description: "Windows 'Enhance Pointer Precision' modifies your aim curve non-linearly.",
            action: "Control Panel > Mouse > Pointer Options > Uncheck 'Enhance pointer precision'.",
            impact: "Critical",
        },
    ],
    esports: [
        {
            title: "ULTIMATE ESPORTS MODE (One-Click)",
            description: "Apply ALL competitive optimizations at once: CPU Scheduler, RAM Compression OFF, Network Latency, USB Power Saving, and Safe Debloat. (System Restart Required)",
            action: "esports_mode",
            impact: "Critical",
        },
        {
            title: "Manual Tweaks Guide",
            description: "Open the advanced guide for BIOS, Registry, and NVIDIA Control Panel tweaks that cannot be automated.",
            action: "Open 'Esports Optimization Guide' artifact",
            impact: "High",
        }
    ],
    network: [
        {
            title: "Ethernet vs Wi-Fi",
            description: "Wi-Fi is half-duplex and subject to interference. Ethernet is full-duplex.",
            action: "Always use a CAT6 LAN cable for competitive gaming.",
            impact: "Critical",
        },
        {
            title: "Disable Large Send Offload (LSO)",
            description: "Prevents the OS from offloading packet segmentation to the NIC, which can cause latency spikes.",
            action: "Device Manager > Network Adapters > [Your NIC] > Properties > Advanced > Disable all 'Large Send Offload' variants.",
            impact: "High",
        },
        {
            title: "Energy Efficient Ethernet (Green Ethernet)",
            description: "Powers down the LAN port during low activity, causing a delay (wake-up) when data is sent.",
            action: "Device Manager > Network Adapters > [Your NIC] > Properties > Advanced > Disable 'Energy Efficient Ethernet'.",
            impact: "High",
        },
        {
            title: "DNS Configuration",
            description: "Faster DNS lookup can slightly improve initial connection times, but not in-game ping.",
            action: "Use Cloudflare (1.1.1.1) or Google (8.8.8.8).",
            impact: "Low",
        },
        {
            title: "TCP No-Delay (Nagle's Algorithm)",
            description: "Disabling Nagle's algorithm sends small packets immediately instead of bundling them.",
            action: "Requires Registry Edit (TcpAckFrequency). *Advanced User Only*",
            impact: "Medium",
        },
    ],
    ingame: [
        {
            title: "Nvidia Reflex / AMD Anti-Lag",
            description: "Reduces the render queue to lower system latency.",
            action: "Set to 'On + Boost' in video settings.",
            impact: "High",
        },
        {
            title: "Fullscreen Mode",
            description: "Exclusive Fullscreen bypasses the DWM (Desktop Window Manager) compositor.",
            action: "Always choose 'Fullscreen' over 'Borderless Window'.",
            impact: "Medium",
        },
        {
            title: "Frame Rate Cap",
            description: "Capping FPS slightly below your Max GPU usage prevents maxing out the GPU queue.",
            action: "Cap FPS to 3-4 frames below your refresh rate if using G-Sync.",
            impact: "High",
        },
    ],
};

// Categorized optimizations for better UI organization
const optimizationCategories = {
    proven: {
        title: "⚡ PROVEN LATENCY & FPS",
        color: "from-amber-500/20 to-red-900/20",
        borderColor: "border-amber-500/50",
        items: [
            { id: "msi_mode_gpu", title: "MSI Mode GPU", description: "Enable MSI for GPU - reduces DPC latency significantly!", icon: Zap, color: "text-amber-500", warning: "ต้อง Restart - ลด interrupt latency" },
            { id: "disable_nagle", title: "Disable Nagle's Algorithm", description: "Lower ping in online games - disables TCP packet bundling.", icon: Wifi, color: "text-amber-400", warning: "อาจเพิ่ม network overhead เล็กน้อย" },
            { id: "csrss_priority", title: "CSRSS High Priority", description: "Boost Windows input handler priority - faster mouse/keyboard.", icon: Crosshair, color: "text-amber-500", warning: "เพิ่ม priority ของระบบ Windows - อาจกระทบระบบอื่น" },
            { id: "disable_core_parking", title: "Disable Core Parking", description: "Keep all CPU cores active - reduces micro-stutters.", icon: Cpu, color: "text-amber-400", warning: "เพิ่มการใช้พลังงานและความร้อน" },
            { id: "gpu_prerender_frames", title: "GPU Pre-Render = 1", description: "Reduce GPU queue to 1 frame - less input lag.", icon: Zap, color: "text-amber-500", warning: "อาจทำให้ FPS ต่ำลงในบางเกม" },
            { id: "disable_hpet", title: "Disable HPET", description: "Can improve FPS - test in your games!", icon: Cpu, color: "text-amber-400", warning: "ต้อง Restart - ขึ้นอยู่กับฮาร์ดแวร์" },
            { id: "dwm_latency_fix", title: "DWM Latency Fix", description: "Set DWM max frame latency to 1.", icon: Monitor, color: "text-amber-500", warning: "อาจทำให้ desktop animation ไม่ลื่น" },
            { id: "intel_turbo_sustained", title: "Intel Turbo Aggressive", description: "Sustained Turbo Boost for Intel CPUs.", icon: Zap, color: "text-amber-400", warning: "เฉพาะ Intel CPU - เพิ่มความร้อนและพลังงาน" },
            { id: "disable_cpu_idle", title: "Disable CPU C-States", description: "No latency spikes from CPU idle states.", icon: Cpu, color: "text-amber-500", warning: "เพิ่มการใช้พลังงานและความร้อน" },
            { id: "mouse_data_queue", title: "Mouse/KB Queue Optimize", description: "Optimize input device data queue size.", icon: Crosshair, color: "text-amber-400", warning: "เปลี่ยนแปลงการตั้งค่า input queue" },
            { id: "network_power_off", title: "Network Power Save OFF", description: "Disable network adapter power saving - stable ping.", icon: Wifi, color: "text-amber-500", warning: "อุปกรณ์เครือข่ายใช้พลังงานมากขึ้น" },
        ]
    },
    nvidia: {
        title: "🟢 NVIDIA GPU",
        color: "from-green-500/20 to-green-900/20",
        borderColor: "border-green-500/30",
        items: [
            { id: "nvidia_optimize", title: "NVIDIA Registry Tweaks", description: "Apply NVIDIA-specific registry optimizations.", icon: Zap, color: "text-green-500", warning: "เฉพาะ NVIDIA GPU - เปลี่ยนแปลงการตั้งค่า registry" },
            { id: "nvidia_low_latency", title: "NVIDIA Low Latency", description: "Registry tweaks for reduced input lag.", icon: Zap, color: "text-green-400", warning: "เปลี่ยนแปลงการตั้งค่า NVIDIA" },
            { id: "enable_hags", title: "Enable HAGS", description: "Hardware-Accelerated GPU Scheduling.", icon: Zap, color: "text-green-500", warning: "ต้อง Restart - Windows 10 version 2004+ เท่านั้น" },
        ]
    },
    amd: {
        title: "🔴 AMD GPU",
        color: "from-red-500/20 to-red-900/20",
        borderColor: "border-red-500/30",
        items: [
            { id: "amd_anti_lag", title: "AMD Anti-Lag", description: "Enable AMD Anti-Lag for reduced input latency.", icon: Zap, color: "text-red-500", warning: "เฉพาะ AMD GPU - ต้องมี Radeon Software" },
            { id: "amd_disable_chill", title: "Disable Radeon Chill", description: "Disable Radeon Chill for maximum FPS.", icon: Zap, color: "text-red-400", warning: "เฉพาะ AMD GPU - เพิ่มการใช้พลังงาน GPU" },
            { id: "amd_shader_cache", title: "AMD Shader Cache", description: "Optimize AMD shader cache settings.", icon: Cpu, color: "text-red-500", warning: "เฉพาะ AMD GPU - ใช้พื้นที่ฮาร์ดดิสก์มากขึ้น" },
            { id: "amd_tessellation", title: "AMD Tessellation", description: "Set tessellation to application-controlled.", icon: Cpu, color: "text-red-400", warning: "เฉพาะ AMD GPU - ขึ้นอยู่กับเกม" },
            { id: "amd_gpu_workload", title: "AMD GPU Workload", description: "Set GPU workload mode to Graphics.", icon: Zap, color: "text-red-500", warning: "เฉพาะ AMD GPU - ไม่เหมาะกับ compute workloads" },
        ]
    },
    intel: {
        title: "🔵 Intel GPU",
        color: "from-blue-500/20 to-blue-900/20",
        borderColor: "border-blue-500/30",
        items: [
            { id: "intel_gpu_optimize", title: "Intel GPU Tweaks", description: "Apply Intel GPU registry optimizations.", icon: Zap, color: "text-blue-500", warning: "เฉพาะ Intel GPU - เปลี่ยนแปลงการตั้งค่า registry" },
            { id: "disable_dpi_scaling", title: "Disable DPI Scaling", description: "Set DPI to 100% for less input lag.", icon: Monitor, color: "text-blue-400", warning: "อาจทำให้ข้อความและ UI เล็กเกินไปในจอความละเอียดสูง" },
        ]
    },
    cpu: {
        title: "⚡ CPU & Memory",
        color: "from-yellow-500/20 to-orange-900/20",
        borderColor: "border-yellow-500/30",
        items: [
            { id: "ultimate_power", title: "Ultimate Performance Plan", description: "Enable hidden high performance power plan.", icon: Zap, color: "text-yellow-500", warning: "เพิ่มการใช้พลังงานสูงสุด - ไม่เหมาะกับ laptop" },
            { id: "max_cpu_performance", title: "Max CPU Performance", description: "Set CPU minimum to 100%, no throttling.", icon: Cpu, color: "text-orange-500", warning: "เพิ่มการใช้พลังงานและความร้อน - CPU ทำงานเต็มที่ตลอดเวลา" },
            { id: "disable_throttling", title: "Disable Power Throttling", description: "Prevent Windows from throttling processes.", icon: Cpu, color: "text-yellow-400", warning: "อาจทำให้ระบบร้อนและใช้พลังงานมากขึ้น" },
            { id: "high_timer_resolution", title: "High Timer Resolution", description: "Force high precision timer for lower input lag.", icon: Zap, color: "text-yellow-500", warning: "ต้อง Restart - อาจเพิ่ม CPU overhead เล็กน้อย" },
            { id: "game_priority", title: "Game Priority Mode", description: "Set system responsiveness to 0% for games.", icon: Gamepad2, color: "text-orange-400", warning: "อาจทำให้ background apps ช้าลง" },
            { id: "game_scheduler", title: "Game Scheduler High", description: "Set MMCSS game scheduler to High priority.", icon: Cpu, color: "text-yellow-500", warning: "เพิ่ม priority ของเกม - อาจกระทบ apps อื่น" },
            { id: "memory_priority", title: "Memory Optimization", description: "Disable paging executive for gaming.", icon: Cpu, color: "text-orange-400", warning: "ใช้ RAM มากขึ้น - อาจทำให้ระบบมี RAM น้อยลง" },
            { id: "disable_page_combining", title: "Disable Page Combining", description: "Better memory performance.", icon: Cpu, color: "text-yellow-400", warning: "ใช้ RAM มากขึ้น" },
            { id: "high_io_priority", title: "High I/O Priority", description: "Set I/O priority to High for games.", icon: Zap, color: "text-orange-500", warning: "อาจทำให้ background I/O operations ช้าลง" },
            { id: "large_system_cache", title: "Optimize System Cache", description: "Configure cache for gaming workloads.", icon: Cpu, color: "text-yellow-400", warning: "ใช้ RAM มากขึ้นสำหรับ cache" },
            { id: "split_threshold", title: "SvcHost Split Threshold", description: "Optimize service splitting for high RAM.", icon: Cpu, color: "text-orange-500", warning: "เหมาะกับระบบที่มี RAM มาก (>16GB)" },
            { id: "clear_standby_ram", title: "Clear Standby RAM", description: "Force garbage collection to free memory.", icon: Cpu, color: "text-yellow-400", warning: "อาจทำให้ระบบช้าชั่วคราวขณะ clear memory" },
            { id: "disable_spectre_meltdown", title: "Disable Spectre/Meltdown", description: "+5-10% CPU performance.", icon: Zap, color: "text-red-500", warning: "ลดความปลอดภัย - เสี่ยงต่อ malware attacks" },
        ]
    },
    network: {
        title: "🌐 Network",
        color: "from-blue-500/20 to-blue-900/20",
        borderColor: "border-blue-500/30",
        items: [
            { id: "tcp_optimizer", title: "TCP/IP Optimizer", description: "Optimize TCP stack for lower latency.", icon: Wifi, color: "text-blue-500", warning: "เปลี่ยนแปลงการตั้งค่า network stack - อาจต้อง reconfigure" },
            { id: "remove_throttling", title: "Disable Network Throttling", description: "Remove network bandwidth limits.", icon: Wifi, color: "text-blue-400", warning: "อาจเพิ่ม CPU usage สำหรับ network processing" },
            { id: "set_dns_google", title: "Set Google DNS", description: "Use Google's fast DNS servers (8.8.8.8).", icon: Globe, color: "text-blue-500", warning: "เปลี่ยน DNS ไปใช้ Google - ตรวจสอบ privacy policy" },
            { id: "flush_dns", title: "Flush DNS Cache", description: "Clear outdated DNS entries.", icon: Globe, color: "text-blue-400", warning: "ชั่วคราว - DNS lookup อาจช้าลงเล็กน้อย" },
            { id: "net_reset", title: "Reset Network Stack", description: "Reset Winsock and network components.", icon: Wifi, color: "text-blue-500", warning: "ต้อง Restart - อาจต้อง reconfigure network settings" },
        ]
    },
    input: {
        title: "🖱️ Input Devices & Macros",
        color: "from-pink-500/20 to-pink-900/20",
        borderColor: "border-pink-500/50",
        items: [
            { id: "razer_priority", title: "Razer Synapse Priority", description: "Set Razer Synapse to High Priority - faster macros!", icon: Crosshair, color: "text-pink-500", warning: "เฉพาะ Razer devices - ต้องมี Razer Synapse ติดตั้ง" },
            { id: "usb_selective_suspend", title: "USB Selective Suspend OFF", description: "Stop USB power-down delays.", icon: Zap, color: "text-pink-400", warning: "เพิ่มการใช้พลังงาน - USB devices ไม่เข้าสู่โหมดประหยัดพลังงาน" },
            { id: "usb_power_management", title: "USB Power Management OFF", description: "Prevents USB controller sleep.", icon: Cpu, color: "text-pink-500", warning: "เพิ่มการใช้พลังงาน - อุปกรณ์ USB ใช้พลังงานตลอดเวลา" },
            { id: "macro_timer_resolution", title: "Macro Timer 0.5ms", description: "High resolution timer for precise macros.", icon: Zap, color: "text-pink-400", warning: "อาจเพิ่ม CPU overhead เล็กน้อย" },
            { id: "hid_thread_priority", title: "HID Thread Priority", description: "Prioritize mouse/keyboard input processing.", icon: Crosshair, color: "text-pink-500", warning: "เพิ่ม priority ของ input processing - อาจกระทบระบบอื่น" },
            { id: "usb_polling_max", title: "USB Polling Optimize", description: "Optimize USB hubs for max polling rate.", icon: Zap, color: "text-pink-400", warning: "เพิ่มการใช้พลังงาน USB - อาจต้อง revert ผ่าน Device Manager" },
            { id: "win_input_latency", title: "Windows Input Latency", description: "Reduce system input latency.", icon: Crosshair, color: "text-pink-500", warning: "เปลี่ยนแปลงการตั้งค่า Windows UI - อาจทำให้ UI ตอบสนองเร็วเกินไป" },
        ]
    },
    windows: {
        title: "🪟 Windows System",
        color: "from-purple-500/20 to-purple-900/20",
        borderColor: "border-purple-500/30",
        items: [
            { id: "disable_gamebar", title: "Disable Game Bar & DVR", description: "Remove Xbox overlay causing input lag.", icon: Gamepad2, color: "text-purple-500", warning: "ปิดการใช้งาน Win+G และ screen recording ของ Windows" },
            { id: "gpu_priority", title: "Boost GPU Priority", description: "Give games absolute GPU priority.", icon: Zap, color: "text-purple-400", warning: "เกมได้ GPU priority สูงสุด - อาจทำให้ apps อื่นใช้ GPU ไม่ได้เต็มที่" },
            { id: "disable_vbs", title: "Disable VBS/Core Isolation", description: "Disable security feature for +5-15% FPS.", icon: ShieldAlert, color: "text-purple-500", warning: "ลดความปลอดภัย - เสี่ยงต่อ malware - ต้อง Restart" },
            { id: "disable_fullscreen_opt", title: "Disable Fullscreen Opt", description: "Globally disable fullscreen optimizations.", icon: Monitor, color: "text-purple-400", warning: "อาจทำให้ alt-tab ในเกมช้าลง" },
            { id: "disable_visual_effects", title: "Disable Visual Effects", description: "Set Windows to Performance mode.", icon: Monitor, color: "text-purple-500", warning: "Windows จะดูไม่สวย - ปิด animation และ transparency" },
            { id: "disable_mouse_accel", title: "Disable Mouse Accel", description: "Raw mouse input for FPS games.", icon: Crosshair, color: "text-purple-400", warning: "อาจต้อง log out/in หรือ restart เพื่อให้มีผล" },
            { id: "enable_game_mode", title: "Enable Game Mode", description: "Windows Game Mode for priority.", icon: Gamepad2, color: "text-purple-500", warning: "อาจทำให้ background apps ช้าลง" },
            { id: "disable_startup_delay", title: "Disable Startup Delay", description: "Remove 10-second startup delay.", icon: PowerIcon, color: "text-purple-400", warning: "apps อาจ start พร้อมกัน - อาจทำให้ boot ช้าลง" },
        ]
    },
    gamefps: {
        title: "🎮 Game FPS & Point Blank",
        color: "from-lime-500/20 to-lime-900/20",
        borderColor: "border-lime-500/50",
        items: [
            { id: "disable_vsync_global", title: "Disable VSync Global", description: "Uncap FPS globally for all games.", icon: Zap, color: "text-lime-500", warning: "อาจเกิด screen tearing - เกมบางเกมอาจมี FPS ไม่สม่ำเสมอ" },
            { id: "gpu_frame_queue", title: "GPU Frame Queue", description: "Optimize GPU frame queue - smoother gameplay.", icon: Cpu, color: "text-lime-400", warning: "ปิดการตรวจจับ GPU timeout - อาจทำให้ crash ไม่แสดง error" },
            { id: "windows_game_boost", title: "Windows Game Boost", description: "Allocate more resources to games.", icon: Gamepad2, color: "text-lime-500", warning: "เกมได้ resources มากขึ้น - อาจทำให้ background apps ช้าลง" },
            { id: "force_fullscreen_exclusive", title: "Force Fullscreen Exclusive", description: "Fullscreen exclusive - better input response.", icon: Monitor, color: "text-lime-400", warning: "alt-tab อาจช้าลง - บางเกมอาจไม่รองรับ" },
            { id: "dx9_optimize", title: "DirectX 9 Optimize", description: "Optimize DX9 for older games like PB.", icon: Zap, color: "text-lime-500", warning: "เฉพาะเกม DX9 เท่านั้น - เกมใหม่อาจไม่ได้รับผล" },
            { id: "pointblank_optimize", title: "Point Blank Optimize", description: "PB: High Priority + FSO Disabled!", icon: Crosshair, color: "text-lime-400", warning: "เฉพาะ Point Blank - ต้องมีเกมติดตั้งที่ path ที่ระบุ" },
            { id: "game_input_boost", title: "Game Input Boost", description: "Reduce input processing delay.", icon: Zap, color: "text-lime-500", warning: "ลด system responsiveness - อาจทำให้ background processing ช้าลง" },
        ]
    },
    services: {
        title: "🔧 Services & Background",
        color: "from-gray-500/20 to-gray-900/20",
        borderColor: "border-gray-500/30",
        items: [
            { id: "disable_background_apps", title: "Disable Background Apps", description: "Stop Windows background apps.", icon: PowerIcon, color: "text-gray-400", warning: "apps ทำงานใน background ไม่ได้ - อาจกระทบการ sync และ notifications" },
            { id: "disable_notifications", title: "Disable Notifications", description: "Turn off all notifications.", icon: ShieldAlert, color: "text-gray-500", warning: "ไม่ได้รับ notifications จาก apps และ Windows" },
            { id: "disable_cortana", title: "Disable Cortana", description: "Reduce CPU/RAM from Cortana.", icon: PowerIcon, color: "text-gray-400", warning: "ปิดการใช้งาน Cortana - voice search ไม่ทำงาน" },
            { id: "disable_xbox_services", title: "Disable Xbox Services", description: "Stop Xbox background services.", icon: Gamepad2, color: "text-gray-500", warning: "Xbox Game Bar และ features อื่นๆ อาจไม่ทำงาน" },
            { id: "disable_telemetry", title: "Disable Telemetry", description: "Stop Windows diagnostic data.", icon: ShieldAlert, color: "text-gray-400", warning: "Windows จะไม่ส่งข้อมูล diagnostic - อาจกระทบการ update" },
            { id: "optimize_services", title: "Disable Unused Services", description: "Stop Search, Print Spooler, Fax.", icon: Cpu, color: "text-gray-500", warning: "ปิด Search และ Print Spooler - ไม่สามารถค้นหาไฟล์และพิมพ์ได้" },
            { id: "disable_indexing", title: "Disable Search Indexing", description: "Stop Windows Search service.", icon: Cpu, color: "text-gray-400", warning: "Windows Search จะไม่ index ไฟล์ - การค้นหาจะช้าลง" },
            { id: "disable_error_reporting", title: "Disable Error Reporting", description: "Stop Windows Error Reporting.", icon: PowerIcon, color: "text-gray-500", warning: "Windows จะไม่ส่ง error reports - อาจกระทบการแก้ไข bug" },
            { id: "disable_remote_assistance", title: "Disable Remote Assistance", description: "Turn off Remote Assistance.", icon: ShieldAlert, color: "text-gray-400", warning: "ไม่สามารถให้คนอื่นช่วย remote เข้ามาได้" },
            { id: "disable_scheduled_tasks", title: "Disable Telemetry Tasks", description: "Disable telemetry scheduled tasks.", icon: Cpu, color: "text-gray-500", warning: "ปิด scheduled tasks ของ Microsoft - อาจกระทบการ maintenance" },
            { id: "disable_windows_tips", title: "Disable Windows Tips", description: "Turn off tips and suggestions.", icon: PowerIcon, color: "text-gray-400", warning: "ไม่ได้รับ tips และ suggestions จาก Windows" },
            { id: "enable_focus_assist", title: "Enable Focus Assist", description: "Block notifications during gaming.", icon: ShieldAlert, color: "text-gray-500", warning: "notifications จะถูกบล็อค - อาจพลาดข้อความสำคัญ" },
        ]
    },
    maintenance: {
        title: "🧹 Maintenance",
        color: "from-cyan-500/20 to-cyan-900/20",
        borderColor: "border-cyan-500/30",
        items: [
            { id: "clean_temp", title: "Wipe Temp Files", description: "Delete temporary files.", icon: Play, color: "text-cyan-500", warning: "ลบไฟล์ชั่วคราวทั้งหมด - apps ที่ใช้ temp files อาจช้าลงชั่วคราว" },
            { id: "disk_cleanup", title: "Disk Cleanup", description: "Run Windows Disk Cleanup.", icon: Play, color: "text-cyan-400", warning: "อาจใช้เวลานาน - ตรวจสอบไฟล์ที่จะลบก่อน" },
            { id: "optimize_ssd", title: "SSD TRIM Optimize", description: "Run TRIM for SSD performance.", icon: Cpu, color: "text-cyan-500", warning: "เฉพาะ SSD เท่านั้น - ไม่เหมาะกับ HDD" },
            { id: "defrag_hdd", title: "Defragment HDD", description: "Defrag HDD (skip for SSD).", icon: Cpu, color: "text-cyan-400", warning: "เฉพาะ HDD เท่านั้น! อย่าใช้กับ SSD - ใช้เวลานานหลายนาที" },
            { id: "disable_hibernation", title: "Disable Hibernation", description: "Free SSD space, reduce I/O.", icon: PowerIcon, color: "text-cyan-500", warning: "ไม่สามารถใช้ hibernation ได้ - ต้องใช้ sleep หรือ shutdown แทน" },
            { id: "optimize_prefetch", title: "Disable Prefetch", description: "Optimize for SSD.", icon: Cpu, color: "text-cyan-400", warning: "เหมาะกับ SSD - อาจทำให้ boot ช้าลงเล็กน้อยใน HDD" },
            { id: "disable_fast_startup", title: "Disable Fast Startup", description: "Fix driver issues.", icon: PowerIcon, color: "text-cyan-500", warning: "boot จะช้าลง แต่แก้ปัญหา driver issues ได้" },
            { id: "pause_windows_update", title: "Pause Windows Updates", description: "Pause updates during gaming.", icon: ShieldAlert, color: "text-cyan-400", warning: "หยุดการอัปเดต Windows - เสี่ยงต่อความปลอดภัย ควรเปิดคืนหลังเล่นเกม" },
            { id: "disable_defender_realtime", title: "Disable Defender Realtime", description: "Temporarily disable Defender.", icon: ShieldAlert, color: "text-cyan-500", warning: "ลดความปลอดภัยอย่างมาก - ต้องเปิดคืนหลังเล่นเกมเสมอ!" },
            { id: "disable_bluetooth", title: "Disable Bluetooth", description: "Turn off Bluetooth.", icon: Wifi, color: "text-cyan-400", warning: "อุปกรณ์ Bluetooth ทั้งหมดจะไม่ทำงาน" },
        ]
    }
};

// Legacy automations array for backward compatibility
const automations = [
    {
        id: "disable_gamebar",
        title: "Disable Game Bar & DVR",
        description: "Removes background recording services which are known to cause input lag, stuttering, and FPS drops in Windows 11.",
        icon: Gamepad2,
        color: "text-red-500",
        warning: "Disables 'Win+G' and built-in screen recording."
    },
    {
        id: "gpu_priority",
        title: "Boost GPU Priority (Games)",
        description: "Tweaks Windows Multimedia Class Scheduler to give 'Games' absolute priority for GPU and CPU cycles.",
        icon: Zap,
        color: "text-orange-500",
    },
    {
        id: "disable_throttling",
        title: "Disable Power Throttling",
        description: "Forces Windows to provide 100% power to all game processes, preventing the OS from 'throttling' them for efficiency.",
        icon: Cpu,
        color: "text-pink-500",
    },
    {
        id: "disable_hibernation",
        title: "Disable Hibernation",
        description: "Disables deep sleep services and deletes hiberfil.sys, reducing background disk I/O and freeing up SSD space.",
        icon: PowerIcon,
        color: "text-gray-400",
    },
    {
        id: "ultimate_power",
        title: "Ultimate Performance Plan",
        description: "Creates and enables the hidden High Performance power plan for maximum CPU frequency.",
        icon: Play,
        color: "text-primary",
    },
    {
        id: "enable_hags",
        title: "Enable HAGS",
        description: "Hardware-Accelerated GPU Scheduling - Lets GPU manage its own memory, reducing CPU overhead.",
        icon: Zap,
        color: "text-green-500",
        warning: "Requires system restart."
    },
    {
        id: "disable_vbs",
        title: "Disable VBS/Core Isolation",
        description: "Disables Virtualization-Based Security which can cause 5-15% FPS loss in games.",
        icon: ShieldAlert,
        color: "text-red-400",
        warning: "Reduces security, requires restart."
    },
    {
        id: "disable_mouse_accel",
        title: "Disable Mouse Acceleration",
        description: "Removes 'Enhance Pointer Precision' for consistent mouse movement in FPS games.",
        icon: Crosshair,
        color: "text-cyan-400",
    },
    {
        id: "disable_visual_effects",
        title: "Disable Visual Effects",
        description: "Sets Windows to Performance mode, disabling animations and transparency effects.",
        icon: Monitor,
        color: "text-purple-400",
    },
    {
        id: "optimize_prefetch",
        title: "Disable Prefetch/Superfetch",
        description: "Optimizes for SSD by disabling prefetch services that are designed for HDDs.",
        icon: Cpu,
        color: "text-blue-400",
    },
    {
        id: "high_timer_resolution",
        title: "High Timer Resolution",
        description: "Forces Windows to use high precision timer for lower input latency.",
        icon: Zap,
        color: "text-yellow-400",
        warning: "Requires system restart."
    },
    {
        id: "disable_startup_delay",
        title: "Disable Startup Delay",
        description: "Removes the 10-second startup delay Windows applies to apps.",
        icon: Play,
        color: "text-green-400",
    },
    {
        id: "disable_fullscreen_opt",
        title: "Disable Fullscreen Optimizations",
        description: "Globally disables Windows fullscreen optimizations that can cause input lag.",
        icon: Monitor,
        color: "text-orange-400",
    },
    {
        id: "pause_windows_update",
        title: "Pause Windows Updates",
        description: "Pauses Windows Updates to prevent interruptions during gaming sessions.",
        icon: ShieldAlert,
        color: "text-yellow-500",
        warning: "Remember to enable updates for security."
    },
    {
        id: "disable_cortana",
        title: "Disable Cortana",
        description: "Disables Cortana to reduce background CPU and memory usage.",
        icon: PowerIcon,
        color: "text-gray-500",
    },
    {
        id: "optimize_services",
        title: "Disable Unused Services",
        description: "Stops Windows Search, Print Spooler, and Fax services to free resources.",
        icon: Cpu,
        color: "text-red-400",
        warning: "Disables search & printing."
    },
    {
        id: "flush_dns",
        title: "Flush DNS Cache",
        description: "Clears outdated DNS entries which can resolve some 'cannot connect' issues.",
        icon: Globe,
        color: "text-blue-400",
    },
    {
        id: "net_reset",
        title: "Reset Network Stack",
        description: "Resets internal Windows networking components. Fixes rare ping spikes.",
        icon: Wifi,
        color: "text-purple-400",
        warning: "Requires Restart after running."
    },
    {
        id: "set_dns_google",
        title: "Set Google DNS",
        description: "Automatically sets your Wi-Fi and Ethernet DNS to Google's fast servers (8.8.8.8).",
        icon: Globe,
        color: "text-blue-500",
    },
    {
        id: "remove_throttling",
        title: "Disable Network Throttling",
        description: "Prevents Windows from limiting network processing power when you have multimedia apps open.",
        icon: Wifi,
        color: "text-cyan-500",
    },
    {
        id: "clean_temp",
        title: "Wipe Temporary Files",
        description: "Deletes files in %TEMP% directory to free up space and potentially improve disk IO.",
        icon: Play,
        color: "text-green-400",
    },
    // NEW BATCH
    {
        id: "nvidia_optimize",
        title: "NVIDIA Optimizations",
        description: "Apply registry tweaks to optimize NVIDIA GPU performance.",
        icon: Zap,
        color: "text-green-500",
    },
    {
        id: "enable_game_mode",
        title: "Enable Game Mode",
        description: "Enable Windows Game Mode to prioritize game processes.",
        icon: Gamepad2,
        color: "text-blue-500",
    },
    {
        id: "optimize_ssd",
        title: "SSD TRIM Optimize",
        description: "Run TRIM command to optimize SSD performance.",
        icon: Cpu,
        color: "text-purple-500",
    },
    {
        id: "tcp_optimizer",
        title: "TCP/IP Optimizer",
        description: "Optimize TCP/IP stack for lower latency gaming connections.",
        icon: Wifi,
        color: "text-blue-400",
    },
    {
        id: "disable_background_apps",
        title: "Disable Background Apps",
        description: "Stop Windows background apps from consuming CPU and RAM.",
        icon: PowerIcon,
        color: "text-orange-400",
    },
    {
        id: "disable_notifications",
        title: "Disable Notifications",
        description: "Turn off all notifications to prevent interruptions during gaming.",
        icon: ShieldAlert,
        color: "text-yellow-400",
    },
    {
        id: "disable_bluetooth",
        title: "Disable Bluetooth",
        description: "Turn off Bluetooth to save power and reduce interference.",
        icon: Wifi,
        color: "text-gray-400",
    },
    {
        id: "disable_xbox_services",
        title: "Disable Xbox Services",
        description: "Stop Xbox background services to free up resources.",
        icon: Gamepad2,
        color: "text-green-400",
    },
    {
        id: "disable_telemetry",
        title: "Disable Telemetry",
        description: "Stop Windows from collecting and sending diagnostic data.",
        icon: ShieldAlert,
        color: "text-red-400",
    },
    {
        id: "clear_standby_ram",
        title: "Clear Standby RAM",
        description: "Force garbage collection to free up cached memory.",
        icon: Cpu,
        color: "text-cyan-400",
    },
    {
        id: "max_cpu_performance",
        title: "Max CPU Performance",
        description: "Set CPU minimum performance to 100% - no throttling at all.",
        icon: Zap,
        color: "text-red-500",
        warning: "May increase power consumption."
    },
    // BATCH 3 - MORE OPTIMIZATIONS
    {
        id: "nvidia_low_latency",
        title: "NVIDIA Low Latency",
        description: "Apply NVIDIA-specific registry tweaks for reduced input lag.",
        icon: Zap,
        color: "text-green-500",
    },
    {
        id: "disable_indexing",
        title: "Disable Search Indexing",
        description: "Stop Windows Search service to reduce background disk I/O.",
        icon: Cpu,
        color: "text-blue-400",
    },
    {
        id: "disable_defender_realtime",
        title: "Disable Defender Realtime",
        description: "Temporarily disable Windows Defender real-time scanning.",
        icon: ShieldAlert,
        color: "text-red-500",
        warning: "Re-enable after gaming for security!"
    },
    {
        id: "disable_fast_startup",
        title: "Disable Fast Startup",
        description: "Fixes driver issues some users experience with Fast Startup.",
        icon: PowerIcon,
        color: "text-yellow-400",
    },
    {
        id: "large_system_cache",
        title: "Optimize System Cache",
        description: "Configure Large System Cache for gaming workloads.",
        icon: Cpu,
        color: "text-purple-400",
    },
    {
        id: "split_threshold",
        title: "SvcHost Split Threshold",
        description: "Optimize Windows service splitting for systems with high RAM.",
        icon: Cpu,
        color: "text-blue-500",
    },
    {
        id: "game_priority",
        title: "Game Priority Mode",
        description: "Set system responsiveness to 0% - all CPU for foreground apps.",
        icon: Gamepad2,
        color: "text-green-500",
    },
    {
        id: "disk_cleanup",
        title: "Disk Cleanup",
        description: "Run Windows Disk Cleanup to free space.",
        icon: Play,
        color: "text-cyan-400",
    },
    {
        id: "defrag_hdd",
        title: "Defragment HDD",
        description: "Defragment hard drive (for HDD only, skip for SSD).",
        icon: Cpu,
        color: "text-orange-400",
        warning: "HDD only! Takes several minutes."
    },
    {
        id: "disable_remote_assistance",
        title: "Disable Remote Assistance",
        description: "Turn off Remote Assistance feature.",
        icon: ShieldAlert,
        color: "text-gray-400",
    },
    {
        id: "disable_error_reporting",
        title: "Disable Error Reporting",
        description: "Stop Windows Error Reporting service.",
        icon: PowerIcon,
        color: "text-red-400",
    }
];

export default function Optimizer() {
    const [activeTab, setActiveTab] = useState("windows");
    const [running, setRunning] = useState<string | null>(null);
    const [status, setStatus] = useState<{ id: string, msg: string, error?: boolean, hint?: string, output?: string } | null>(null);
    const [isElectron, setIsElectron] = useState(false);
    const [appliedIds, setAppliedIds] = useState<string[]>([]);
    const [loadingState, setLoadingState] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [favorites, setFavorites] = useState<string[]>([]);

    useEffect(() => {
        const loadState = async () => {
            // Check if running in Electron
            if (typeof window !== 'undefined' && window.electronAPI) {
                setIsElectron(true);
                try {
                    // Load applied state from Electron backend (persisted to file)
                    const state = await window.electronAPI.getAppliedOptimizations();
                    if (state && state.appliedIds) {
                        setAppliedIds(state.appliedIds);
                    }
                } catch (e) {
                    console.error('Failed to load applied state:', e);
                    // Fallback to localStorage
                    const saved = localStorage.getItem('appliedOptimizations');
                    if (saved) {
                        setAppliedIds(JSON.parse(saved));
                    }
                }
            } else {
                // Web mode - use localStorage
                const saved = localStorage.getItem('appliedOptimizations');
                if (saved) {
                    setAppliedIds(JSON.parse(saved));
                }
            }
            setLoadingState(false);
        };

        loadState();
        
        // Load favorites
        const savedFavorites = localStorage.getItem('favoriteOptimizations');
        if (savedFavorites) {
            setFavorites(JSON.parse(savedFavorites));
        }
    }, []);

    const toggleFavorite = (id: string) => {
        const newFavorites = favorites.includes(id)
            ? favorites.filter(f => f !== id)
            : [...favorites, id];
        setFavorites(newFavorites);
        localStorage.setItem('favoriteOptimizations', JSON.stringify(newFavorites));
    };

    const filterOptimizations = (items: any[]) => {
        if (!searchQuery.trim()) return items;
        const query = searchQuery.toLowerCase();
        return items.filter(item => 
            item.title?.toLowerCase().includes(query) ||
            item.description?.toLowerCase().includes(query) ||
            item.id?.toLowerCase().includes(query)
        );
    };

    const updateAppliedState = (id: string, isRevert: boolean) => {
        let newIds;
        if (isRevert) {
            newIds = appliedIds.filter(aid => aid !== id);
        } else {
            if (!appliedIds.includes(id)) newIds = [...appliedIds, id];
            else newIds = appliedIds;
        }
        if (newIds) {
            setAppliedIds(newIds);
            // Also save to localStorage as backup
            localStorage.setItem('appliedOptimizations', JSON.stringify(newIds));
        }
    };

    const applyOptimization = async (id: string, isRevert: boolean = false) => {
        setRunning(id);
        setStatus(null);
        try {
            if (typeof window !== 'undefined' && window.electronAPI) {
                const result = await window.electronAPI.runOptimization(id, isRevert);
                if (result.success) {
                    setStatus({ id, msg: result.message || 'Success!', output: result.output });
                    updateAppliedState(id, isRevert);
                } else {
                    setStatus({ id, msg: result.error || 'Failed', error: true, hint: result.hint, output: result.output });
                }
            } else {
                // Legacy web fallback (no revert logical implemented for web)
                if (isRevert) {
                    setStatus({ id, msg: "Restore not available in web mode", error: true });
                    return;
                }
                const res = await fetch('/api/optimize/apply', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: id })
                });
                const data = await res.json();
                if (data.success) {
                    setStatus({ id, msg: data.message });
                } else {
                    setStatus({ id, msg: data.error || data.detail, error: true, hint: data.hint });
                }
            }
        } catch (e) {
            setStatus({ id, msg: "Connection failed", error: true });
        } finally {
            setRunning(null);
        }
    };

    const revertAllOptimizations = async () => {
        if (appliedIds.length === 0) {
            setStatus({ id: 'revert_all', msg: 'No optimizations to revert.', error: false });
            return;
        }

        if (!confirm(`Are you sure you want to revert all ${appliedIds.length} applied optimizations?`)) {
            return;
        }

        setRunning('revert_all');
        setStatus(null);

        const idsToRevert = [...appliedIds];
        let successCount = 0;
        let failCount = 0;
        const errors: string[] = [];

        try {
            for (const id of idsToRevert) {
                try {
                    if (typeof window !== 'undefined' && window.electronAPI) {
                        const result = await window.electronAPI.runOptimization(id, true);
                        if (result.success) {
                            successCount++;
                            updateAppliedState(id, true);
                        } else {
                            failCount++;
                            errors.push(`${id}: ${result.error || 'Failed'}`);
                        }
                    } else {
                        setStatus({ id: 'revert_all', msg: "Revert all not available in web mode", error: true });
                        setRunning(null);
                        return;
                    }
                } catch (e) {
                    failCount++;
                    errors.push(`${id}: Connection failed`);
                }
            }

            const summaryMsg = `Reverted ${successCount} optimization(s)${failCount > 0 ? `. ${failCount} failed.` : '.'}`;
            setStatus({
                id: 'revert_all',
                msg: summaryMsg,
                error: failCount > 0,
                output: errors.length > 0 ? errors.join('\n') : undefined
            });

            // Clear appliedIds if all succeeded
            if (failCount === 0) {
                setAppliedIds([]);
                localStorage.setItem('appliedOptimizations', JSON.stringify([]));
            }
        } catch (e) {
            setStatus({ id: 'revert_all', msg: "Failed to revert optimizations", error: true });
        } finally {
            setRunning(null);
        }
    };


    return (
        <div className="space-y-8">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-white">Game Optimizer</h1>
                    <p className="text-gray-400 mt-1">Engineering-based recommendations and one-click automations.</p>
                </div>
                {appliedIds.length > 0 && (
                    <button
                        onClick={revertAllOptimizations}
                        disabled={running !== null}
                        className={clsx(
                            "flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all",
                            running === 'revert_all'
                                ? "bg-gray-700 text-gray-400 cursor-wait"
                                : "bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)]"
                        )}
                        title={`Revert all ${appliedIds.length} applied optimizations`}
                    >
                        <RotateCcw size={18} />
                        Revert All ({appliedIds.length})
                    </button>
                )}
            </div>
            {status?.id === 'revert_all' && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={clsx(
                        "flex items-center gap-2 p-4 rounded-lg border",
                        status.error ? "bg-red-500/10 border-red-500/30 text-red-400" : "bg-green-500/10 border-green-500/30 text-green-400"
                    )}
                >
                    {status.error ? <ShieldAlert size={20} /> : <CheckCircle2 size={20} />}
                    <div className="flex-1">
                        <div className="font-bold">{status.msg}</div>
                        {status.output && (
                            <details className="mt-2 cursor-pointer">
                                <summary className="text-xs hover:text-white transition-colors">View Details</summary>
                                <div className="mt-2 p-3 bg-black/80 rounded border border-white/10 font-mono whitespace-pre-wrap max-h-48 overflow-y-auto custom-scrollbar text-xs">
                                    {status.output}
                                </div>
                            </details>
                        )}
                    </div>
                </motion.div>
            )}

            {/* Search Bar */}
            <div className="relative">
                <div className="relative flex items-center gap-2">
                    <Search className="absolute left-4 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search optimizations..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-10 py-3 bg-surface border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-colors"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery("")}
                            className="absolute right-3 text-gray-400 hover:text-white transition-colors"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>
                {searchQuery && (
                    <p className="text-xs text-gray-400 mt-2">
                        Searching in "{activeTab}" tab...
                    </p>
                )}
            </div>

            <div className="flex gap-4 border-b border-white/10 pb-1 overflow-x-auto no-scrollbar">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={clsx(
                                "flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all rounded-t-lg relative whitespace-nowrap",
                                isActive ? "text-primary bg-white/5" : "text-gray-500 hover:text-white"
                            )}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                            {isActive && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-primary"
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="grid gap-4"
                >

                    {activeTab === "esports" ? (
                        <div className="space-y-6">
                            <div className={clsx(
                                "p-4 rounded-lg flex items-center gap-4 border",
                                isElectron ? "bg-purple-500/10 border-purple-500/20" : "bg-primary/10 border-primary/20"
                            )}>
                                <Gamepad2 className="text-purple-400 shrink-0" size={24} />
                                <div>
                                    <h4 className="text-white font-bold text-sm">
                                        Competitive Mode
                                    </h4>
                                    <p className="text-gray-400 text-xs mt-1">
                                        These optimizations are designed for maximum FPS and lowest input lag. They may disable some Windows features like Animations, Power Saving, and Background Services.
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-6">
                                {content.esports.map((item, idx) => (
                                    <Card key={idx} className="p-6 flex flex-col justify-between border-purple-500/20">
                                        <div>
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-3">
                                                    <h3 className="text-lg font-bold text-white">{item.title}</h3>
                                                    {item.action === 'esports_mode' && <span className="bg-purple-500 text-white text-[10px] font-bold px-2 py-0.5 rounded">ULTIMATE</span>}
                                                </div>
                                                <span className={clsx(
                                                    "text-xs px-2 py-1 rounded border",
                                                    item.impact === "Critical" ? "border-red-500/50 text-red-400 bg-red-500/10" : "border-blue-500/50 text-blue-400 bg-blue-500/10"
                                                )}>
                                                    {item.impact} Impact
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-400 mb-4 bg-black/20 p-3 rounded border border-white/5">{item.description}</p>
                                            {item.action === 'esports_mode' && (
                                                <div className="mb-2 p-3 rounded bg-red-500/10 border border-red-500/30">
                                                    <div className="text-xs font-bold text-red-400 flex items-center gap-2 mb-1">
                                                        <ShieldAlert size={14} />
                                                        ⚠️ ความเสี่ยงและข้อควรระวัง:
                                                    </div>
                                                    <ul className="text-xs text-orange-300/90 list-disc list-inside space-y-1 ml-4">
                                                        <li>ต้อง Restart ระบบหลังใช้งาน</li>
                                                        <li>เพิ่มการใช้พลังงานและความร้อนสูง - ไม่เหมาะกับ laptop</li>
                                                        <li>ปิด RAM compression - ใช้ RAM มากขึ้น</li>
                                                        <li>ปิด network throttling - อาจเพิ่ม CPU usage</li>
                                                        <li>ปิด USB power saving - USB devices ใช้พลังงานมากขึ้น</li>
                                                        <li>ปิด telemetry services - อาจกระทบการ update</li>
                                                        <li>เหมาะสำหรับ PC gaming เท่านั้น - ไม่แนะนำสำหรับใช้งานทั่วไป</li>
                                                    </ul>
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-4 flex flex-col gap-3">
                                            {item.action.startsWith('Open') ? (
                                                <div className="text-sm text-gray-400 italic">
                                                    * Check the "Files" provided in the chat response for the "Esports Optimization Guide" artifact.
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <button
                                                            onClick={() => applyOptimization(item.action, false)}
                                                            disabled={running !== null}
                                                            className={clsx(
                                                                "px-4 py-3 rounded font-bold text-sm transition-all flex-1",
                                                                appliedIds.includes(item.action)
                                                                    ? "bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30"
                                                                    : (running === item.action ? "bg-gray-700 text-gray-400 cursor-wait" : "bg-purple-500/20 text-purple-400 border border-purple-500/40 hover:bg-purple-500/30 hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]")
                                                            )}
                                                        >
                                                            {running === item.action ? "Running Optimization..." : (appliedIds.includes(item.action) ? "OPTIMIZATIONS ACTIVE ✓" : "APPLY COMPETITIVE SETTINGS")}
                                                        </button>

                                                        {appliedIds.includes(item.action) && (
                                                            <button
                                                                onClick={() => applyOptimization(item.action, true)}
                                                                disabled={running !== null}
                                                                className="px-4 py-3 rounded font-bold text-sm transition-all bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30"
                                                                title="Restore default settings"
                                                            >
                                                                Revert
                                                            </button>
                                                        )}
                                                    </div>

                                                    {status?.id === item.action && (
                                                        <motion.div
                                                            initial={{ opacity: 0, scale: 0.8 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            className={clsx("flex items-center gap-1 text-xs font-bold mt-2", status.error ? "text-red-400" : "text-green-400")}
                                                        >
                                                            {status.error ? <ShieldAlert size={14} /> : <CheckCircle2 size={14} />}
                                                            {status.error ? "Failed" : "Optimization Applied Successfully"}
                                                        </motion.div>
                                                    )}

                                                    {status?.id === item.action && !status.error && status.output && (
                                                        <motion.details
                                                            initial={{ opacity: 0 }}
                                                            animate={{ opacity: 1 }}
                                                            className="text-[10px] text-gray-400 mt-1 cursor-pointer"
                                                        >
                                                            <summary className="hover:text-white transition-colors">View Output Log</summary>
                                                            <div className="mt-2 p-3 bg-black/80 rounded border border-white/10 font-mono whitespace-pre-wrap max-h-48 overflow-y-auto custom-scrollbar text-xs">
                                                                {status.output}
                                                            </div>
                                                        </motion.details>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ) : activeTab === "auto" ? (
                        <div className="space-y-6">
                            <div className={clsx(
                                "p-4 rounded-lg flex items-center gap-4 border",
                                isElectron ? "bg-green-500/10 border-green-500/20" : "bg-primary/10 border-primary/20"
                            )}>
                                <ShieldAlert className={isElectron ? "text-green-400 shrink-0" : "text-primary shrink-0"} size={24} />
                                <div>
                                    <h4 className="text-white font-bold text-sm">
                                        {isElectron ? "✓ Desktop Mode Active" : "Administrator Rights Required"}
                                    </h4>
                                    <p className="text-gray-400 text-xs mt-1">
                                        {isElectron
                                            ? "Running as Electron app. Right-click the app icon and 'Run as Administrator' for full access."
                                            : "These automations modify system settings. Run the app as Admin for 100% functionality."
                                        }
                                    </p>
                                </div>
                            </div>

                            {/* Categorized Optimizations */}
                            {Object.entries(optimizationCategories).map(([key, category]) => (
                                <div key={key} className={clsx(
                                    "rounded-xl border p-4 mb-6 bg-gradient-to-br",
                                    category.color,
                                    category.borderColor
                                )}>
                                    <h3 className="text-lg font-bold text-white mb-4">{category.title}</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {filterOptimizations(category.items).map((item) => (
                                            <div key={item.id} className="bg-black/30 rounded-lg p-3 border border-white/10 hover:border-white/20 transition-all">
                                                <div className="flex justify-between items-start mb-2">
                                                    <h4 className="text-sm font-bold text-white">{item.title}</h4>
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => toggleFavorite(item.id)}
                                                            className={clsx(
                                                                "p-1 rounded transition-colors",
                                                                favorites.includes(item.id)
                                                                    ? "text-yellow-400 hover:text-yellow-300"
                                                                    : "text-gray-500 hover:text-yellow-400"
                                                            )}
                                                            title={favorites.includes(item.id) ? "Remove from favorites" : "Add to favorites"}
                                                        >
                                                            <Star size={14} fill={favorites.includes(item.id) ? "currentColor" : "none"} />
                                                        </button>
                                                        <item.icon className={clsx(item.color, "shrink-0")} size={16} />
                                                    </div>
                                                </div>
                                                <p className="text-xs text-gray-400 mb-2">{item.description}</p>
                                                {(item as any).warning && (
                                                    <div className="text-[10px] text-orange-400 mb-2">⚠️ {(item as any).warning}</div>
                                                )}
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => applyOptimization(item.id, false)}
                                                        disabled={running !== null}
                                                        className={clsx(
                                                            "px-2 py-1 rounded text-xs font-bold transition-all flex-1",
                                                            appliedIds.includes(item.id)
                                                                ? "bg-green-500/30 text-green-400 border border-green-500/40"
                                                                : running === item.id
                                                                    ? "bg-gray-700 text-gray-400 cursor-wait"
                                                                    : "bg-white/10 text-white border border-white/20 hover:bg-white/20"
                                                        )}
                                                    >
                                                        {running === item.id ? "..." : appliedIds.includes(item.id) ? "✓ Active" : "Apply"}
                                                    </button>
                                                    {appliedIds.includes(item.id) && (
                                                        <button
                                                            onClick={() => applyOptimization(item.id, true)}
                                                            disabled={running !== null}
                                                            className="px-2 py-1 rounded text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30"
                                                        >
                                                            Revert
                                                        </button>
                                                    )}
                                                </div>
                                                {status?.id === item.id && status && (
                                                    <div className={clsx(
                                                        "mt-2 text-[10px] p-1 rounded",
                                                        status.error ? "text-red-400 bg-red-500/10" : "text-green-400 bg-green-500/10"
                                                    )}>
                                                        {status.msg}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}


                        </div>
                    ) : (
                        content[activeTab as keyof typeof content].map((item, idx) => (
                            <Card key={idx} className="group hover:border-primary/20">
                                <div className="flex items-start gap-4">
                                    <div className="mt-1 p-2 rounded bg-surface border border-white/5 group-hover:bg-primary/10 transition-colors">
                                        <ChevronsRight size={20} className="text-gray-500 group-hover:text-primary" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <CardTitle className="text-base group-hover:text-primary transition-colors">{item.title}</CardTitle>
                                            <span className={clsx(
                                                "text-xs px-2 py-1 rounded border",
                                                item.impact === "Critical" ? "border-red-500/50 text-red-400 bg-red-500/10" :
                                                    item.impact === "High" ? "border-orange-500/50 text-orange-400 bg-orange-500/10" :
                                                        "border-blue-500/50 text-blue-400 bg-blue-500/10"
                                            )}>
                                                {item.impact} Impact
                                            </span>
                                        </div>
                                        <CardDescription className="mt-1">{item.description}</CardDescription>
                                        <div className="mt-3 p-3 rounded bg-black/40 border border-white/5 font-mono text-sm text-gray-300">
                                            <span className="text-primary mr-2">$</span>
                                            {item.action}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))
                    )}
                </motion.div>
            </AnimatePresence>
        </div >
    );
}
