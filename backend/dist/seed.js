"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const db = __importStar(require("./db"));
const crypto = __importStar(require("crypto"));
const pg_1 = require("pg");
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const hashPassword = (password) => {
    return crypto.createHash("sha256").update(password).digest("hex");
};
async function nukeAndSeed() {
    console.log("💣 NUKING DATABASE...");
    // Direct pool connection to drop tables
    const pool = new pg_1.Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });
    try {
        // 1. DROP TABLES (The Nuke)
        await pool.query("DROP TABLE IF EXISTS users CASCADE;");
        await pool.query("DROP TABLE IF EXISTS items CASCADE;");
        await pool.query("DROP TABLE IF EXISTS events CASCADE;");
        await pool.query("DROP TABLE IF EXISTS software CASCADE;");
        console.log("✅ Database tables dropped.");
        // 2. RE-INITIALIZE (Rebuild the schema)
        console.log("🏗️ Rebuilding schema...");
        await db.initDatabase();
        // 3. SEED DATA (Strictly matching cred.json structure, 5 rows each)
        console.log("🌱 Seeding data based on cred.json structure...");
        // --- User ---
        await db.createUser("admin_stem", "admin@clbstem.vn", hashPassword("password123"), { theme: "navy_crt", role: "admin" });
        // --- Items (Hardware) - 5 Rows ---
        const items = [
            {
                title: "Robot Dò Line PID V2.1",
                content: "Khung cắt laser gọn nhẹ, điều khiển PID ổn định cho đường chạy tốc độ cao.",
                metadata: {
                    id: "HW-01",
                    name: "Robot Dò Line PID V2.1",
                    date: "2026-12-01",
                    author: ["Team Alpha"],
                    version: "2.1.0",
                    description: "Khung cắt laser gọn nhẹ, điều khiển PID ổn định cho đường chạy tốc độ cao.",
                    img: {
                        thumbnail: "https://placehold.co/640x360/081548/a4c8ff?text=LINE+FOLLOWER",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "Cánh Tay Robot 4-DOF",
                content: "Mô hình cánh tay robot sử dụng servo MG996R, điều khiển qua Bluetooth.",
                metadata: {
                    id: "HW-02",
                    name: "Cánh Tay Robot 4-DOF",
                    date: "2026-11-15",
                    author: ["Team Beta"],
                    version: "1.0.0",
                    description: "Mô hình cánh tay robot sử dụng servo MG996R, điều khiển qua Bluetooth.",
                    img: {
                        thumbnail: "https://placehold.co/640x360/081548/a4c8ff?text=ROBOT+ARM",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "Xe Tự Hành Tránh Vật Cân",
                content: "Sử dụng cảm biến siêu âm HC-SR04 để phát hiện và né chướng ngại vật tự động.",
                metadata: {
                    id: "HW-03",
                    name: "Xe Tự Hành Tránh Vật Cân",
                    date: "2026-10-20",
                    author: ["Team Gamma"],
                    version: "1.5.0",
                    description: "Sử dụng cảm biến siêu âm HC-SR04 để phát hiện và né chướng ngại vật tự động.",
                    img: {
                        thumbnail: "https://placehold.co/640x360/081548/a4c8ff?text=OBSTACLE+CAR",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "Hệ Thống Tưới Cây Tự Động IoT",
                content: "Đo độ ẩm đất và tự động bơm nước, tích hợp dashboard giám sát qua WiFi.",
                metadata: {
                    id: "HW-04",
                    name: "Hệ Thống Tưới Cây Tự Động IoT",
                    date: "2026-09-05",
                    author: ["Team Green"],
                    version: "3.0.0",
                    description: "Đo độ ẩm đất và tự động bơm nước, tích hợp dashboard giám sát qua WiFi.",
                    img: {
                        thumbnail: "https://placehold.co/640x360/081548/a4c8ff?text=IOT+WATERING",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "Mô Hình Cầu Cổng Logic Giáo Dục",
                content: "Bộ kit lắp ráp trực quan giúp học sinh hiểu rõ cách hoạt động của AND, OR, NOT.",
                metadata: {
                    id: "HW-05",
                    name: "Mô Hình Cầu Cổng Logic Giáo Dục",
                    date: "2026-08-12",
                    author: ["Team Edu"],
                    version: "1.0.0",
                    description: "Bộ kit lắp ráp trực quan giúp học sinh hiểu rõ cách hoạt động của AND, OR, NOT.",
                    img: {
                        thumbnail: "https://placehold.co/640x360/081548/a4c8ff?text=LOGIC+GATES",
                        lorem: "lorem",
                    },
                },
            },
        ];
        for (const item of items) {
            await db.createItem(item.title, item.content, item.metadata);
        }
        // --- Events (Activities) - 5 Rows ---
        const events = [
            {
                title: "Phiên Lab Điều Khiển Động Cơ",
                content: [
                    "## Motor Control Lab",
                    "",
                    "Hands-on session covering **PID tuning** and `HC-SR04` ranging.",
                    "",
                    "- Bring a laptop with Arduino IDE installed",
                    "- Teams of 2–3 people",
                    "- Kits provided by the club",
                    "",
                    "```cpp",
                    "float pid(float err) {",
                    "  return kp * err + ki * sum + kd * delta;",
                    "}",
                    "```",
                    "",
                    "> Location: STEM Lab — 14:00",
                    "",
                    "[Sign-up form](https://example.com/signup)",
                ].join("\n"),
                metadata: {
                    id: "ACT-01",
                    name: "Phiên Lab Điều Khiển Động Cơ",
                    date: "2026-12-05",
                    author: ["CLB STEM THTH"],
                    version: "1.0.0",
                    description: "Căn chỉnh PID, đọc dữ liệu cảm biến siêu âm và gỡ lỗi phần cứng trực tiếp tại phòng lab CLB.",
                    img: {
                        thumbnail: "https://placehold.co/480x320/081548/a4c8ff?text=LAB+SESSION",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "Workshop ESP32 IoT",
                content: "Kết nối Wi-Fi, gửi dữ liệu cảm biến theo thời gian thực qua Web.",
                metadata: {
                    id: "ACT-02",
                    name: "Workshop ESP32 IoT",
                    date: "2026-12-18",
                    author: ["CLB STEM THTH"],
                    version: "1.0.0",
                    description: "Kết nối Wi-Fi, gửi dữ liệu cảm biến theo thời gian thực và điều khiển thiết bị qua giao diện web.",
                    img: {
                        thumbnail: "https://placehold.co/480x320/081548/a4c8ff?text=ESP32+WORKSHOP",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "Cuộc Thi RoboCon Cấp Trường",
                content: "Giải đấu đối kháng robot sumo và robot dò line giữa các đội trong trường.",
                metadata: {
                    id: "ACT-03",
                    name: "Cuộc Thi RoboCon Cấp Trường",
                    date: "2026-11-20",
                    author: ["Ban Chủ Nhiệm"],
                    version: "1.0.0",
                    description: "Giải đấu đối kháng robot sumo và robot dò line giữa các đội trong trường.",
                    img: {
                        thumbnail: "https://placehold.co/480x320/081548/a4c8ff?text=ROBOCON",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "Buổi Chia Sẻ Kinh Nghiệm Thi HSG",
                content: "Cựu thành viên CLB chia sẻ bí kíp ôn tập và thực hành cho kỳ thi Học Sinh Giỏi.",
                metadata: {
                    id: "ACT-04",
                    name: "Buổi Chia Sẻ Kinh Nghiệm Thi HSG",
                    date: "2026-10-10",
                    author: ["Cựu Thành Viên"],
                    version: "1.0.0",
                    description: "Cựu thành viên CLB chia sẻ bí kíp ôn tập và thực hành cho kỳ thi Học Sinh Giỏi.",
                    img: {
                        thumbnail: "https://placehold.co/480x320/081548/a4c8ff?text=SHARING+SESSION",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "Triển Lãm Sản Phẩm STEM Cuối Kỳ",
                content: "Trưng bày tất cả các dự án đã hoàn thành trong học kỳ cho phụ huynh và giáo viên.",
                metadata: {
                    id: "ACT-05",
                    name: "Triển Lãm Sản Phẩm STEM Cuối Kỳ",
                    date: "2026-12-25",
                    author: ["CLB STEM THTH"],
                    version: "1.0.0",
                    description: "Trưng bày tất cả các dự án đã hoàn thành trong học kỳ cho phụ huynh và giáo viên.",
                    img: {
                        thumbnail: "https://placehold.co/480x320/081548/a4c8ff?text=EXHIBITION",
                        lorem: "lorem",
                    },
                },
            },
        ];
        for (const event of events) {
            await db.createEvent(event.title, event.content, event.metadata);
        }
        // --- Software (Tapes) - 5 Rows ---
        const software = [
            {
                title: "PID Line-Follower Simulator",
                content: "Mô phỏng PID trực quan trên trình duyệt trước khi nạp lên robot thật.",
                metadata: {
                    id: "pid-sim",
                    name: "PID Line-Follower Simulator",
                    date: "2026-10-20",
                    author: ["Dev Team"],
                    version: "1.3.0",
                    description: "Trình mô phỏng đường chạy và căn chỉnh thông số Kp, Ki, Kd trực quan trên trình duyệt trước khi nạp lên robot thật.",
                    img: {
                        thumbnail: "https://placehold.co/640x360/081548/a4c8ff?text=PID+SIM",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "STEM Sensor Monitor UI",
                content: "Dashboard thời gian thực cho các dự án IoT qua WebSocket/MQTT.",
                metadata: {
                    id: "sensor-ui",
                    name: "STEM Sensor Monitor UI",
                    date: "2026-11-05",
                    author: ["Dev Team"],
                    version: "0.9.0",
                    description: "Biểu đồ nhiệt độ, độ ẩm và ánh sáng qua WebSocket/MQTT. Giao diện Dashboard thời gian thực.",
                    img: {
                        thumbnail: "https://placehold.co/640x360/081548/a4c8ff?text=SENSOR+UI",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "Trình Biên Dịch Arduino Offline",
                content: "Công cụ gọn nhẹ giúp biên dịch và nạp code Arduino mà không cần internet.",
                metadata: {
                    id: "arduino-ide-lite",
                    name: "Trình Biên Dịch Arduino Offline",
                    date: "2026-09-15",
                    author: ["Tools Team"],
                    version: "2.0.0",
                    description: "Công cụ gọn nhẹ giúp biên dịch và nạp code Arduino mà không cần internet.",
                    img: {
                        thumbnail: "https://placehold.co/640x360/081548/a4c8ff?text=ARDUINO+IDE",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "Công Cụ Tính Toán Thông Số Động Cơ",
                content: "Tính toán tỷ số truyền, mô-men xoắn và tốc độ vòng quay dựa trên thông số bánh răng.",
                metadata: {
                    id: "motor-calc",
                    name: "Công Cụ Tính Toán Thông Số Động Cơ",
                    date: "2026-08-30",
                    author: ["Math Team"],
                    version: "1.1.0",
                    description: "Tính toán tỷ số truyền, mô-men xoắn và tốc độ vòng quay dựa trên thông số bánh răng.",
                    img: {
                        thumbnail: "https://placehold.co/640x360/081548/a4c8ff?text=MOTOR+CALC",
                        lorem: "lorem",
                    },
                },
            },
            {
                title: "App Điều Khiển Robot Qua Bluetooth",
                content: "Ứng dụng Android đơn giản với joystick ảo để điều khiển robot qua module HC-05.",
                metadata: {
                    id: "bt-remote",
                    name: "App Điều Khiển Robot Qua Bluetooth",
                    date: "2026-07-22",
                    author: ["Mobile Team"],
                    version: "1.0.5",
                    description: "Ứng dụng Android đơn giản với joystick ảo để điều khiển robot qua module HC-05.",
                    img: {
                        thumbnail: "https://placehold.co/640x360/081548/a4c8ff?text=BT+REMOTE",
                        lorem: "lorem",
                    },
                },
            },
        ];
        for (const sw of software) {
            await db.createSoftware(sw.title, sw.content, sw.metadata);
        }
        console.log("🎉 Database nuked and re-seeded successfully with 5 rows per table!");
    }
    catch (error) {
        console.error("❌ Seeding failed:", error.message);
    }
    finally {
        await pool.end();
    }
}
nukeAndSeed();
//# sourceMappingURL=seed.js.map