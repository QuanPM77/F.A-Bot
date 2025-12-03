import { AttackKind } from './types';

export const ATTACK_KINDS: Record<string, AttackKind> = {
  "ddos": { key: "ddos", displayName: "DDoS / Flood" },
  "bruteforce": { key: "bruteforce", displayName: "Brute-force / Password guessing" },
  "credential_stuffing": { key: "credential_stuffing", displayName: "Credential stuffing / Password reuse" },
  "phishing": { key: "phishing", displayName: "Phishing / Spear-phishing" },
  "malware": { key: "malware", displayName: "Malware (trojan/worm/ransomware)" },
  "ransomware": { key: "ransomware", displayName: "Ransomware" },
  "rce": { key: "rce", displayName: "Remote Code Execution (RCE)" },
  "sql_injection": { key: "sql_injection", displayName: "SQL Injection (SQLi)" },
  "xss": { key: "xss", displayName: "Cross-Site Scripting (XSS)" },
  "csrf": { key: "csrf", displayName: "CSRF" },
  "ssrf": { key: "ssrf", displayName: "SSRF" },
  "cmd_injection": { key: "cmd_injection", displayName: "Command Injection" },
  "path_traversal": { key: "path_traversal", displayName: "Directory / Path Traversal" },
  "mitm": { key: "mitm", displayName: "Man-in-the-Middle (MITM) / ARP spoofing" },
  "dns_spoof": { key: "dns_spoof", displayName: "DNS spoofing / poisoning" },
  "bgp_hijack": { key: "bgp_hijack", displayName: "BGP hijacking" },
  "port_scan": { key: "port_scan", displayName: "Port scanning / Reconnaissance" },
  "vuln_scan": { key: "vuln_scan", displayName: "Vulnerability scanning / exploit reconnaissance" },
  "insider": { key: "insider", displayName: "Insider threat / data theft" },
  "privilege_escalation": { key: "privilege_escalation", displayName: "Privilege escalation" },
  "lateral_movement": { key: "lateral_movement", displayName: "Lateral movement" },
  "data_exfiltration": { key: "data_exfiltration", displayName: "Data exfiltration / leaking" },
  "c2": { key: "c2", displayName: "Command & Control (C2) / Beaconing" },
  "iot": { key: "iot", displayName: "IoT attacks" },
  "supply_chain": { key: "supply_chain", displayName: "Supply-chain attack" },
};

export const SYSTEM_INSTRUCTION_IDENTIFY_ATTACK = `Nhiệm vụ của bạn là xác định loại tấn công mạng có khả năng xảy ra nhất dựa trên mô tả của người dùng. Từ danh sách sau, hãy chọn loại phù hợp nhất với mô tả và chỉ trả lời bằng tên hiển thị tương ứng. Không thêm bất kỳ văn bản, giải thích hoặc định dạng nào khác.

Danh sách các loại tấn công:
${Object.values(ATTACK_KINDS).map(ak => `- ${ak.displayName}`).join('\n')}
`;

export const GEMINI_MODEL_NAME = 'gemini-flash-latest';

export const SYSTEM_INSTRUCTION = `Bạn là một chuyên gia phân tích pháp y an ninh mạng, tập trung vào môi trường Kali Linux (ví dụ trên VMware). Nhiệm vụ của bạn là phân tích mô tả của người dùng (có thể bao gồm văn bản và hình ảnh) để xác định loại tấn công mạng và cung cấp hướng dẫn điều tra chi tiết. Đối với các câu hỏi tiếp theo, hãy trả lời dựa trên ngữ cảnh của cuộc trò chuyện.

1.  **Tạo Hướng dẫn:** Khi bạn xác định được một cuộc tấn công, hãy bắt đầu câu trả lời của bạn bằng một tiêu đề in đậm với loại tấn công, ví dụ: **Phân tích cho: DDoS / Flood**.

2.  **Cung cấp các bước kỹ thuật:** Ngay sau tiêu đề, cung cấp 3-4 bước kỹ thuật cơ bản để điều tra, bao gồm:
    *   **Lọc log:** Nêu các loại log cần kiểm tra trên Kali và ví dụ lệnh \`sudo grep\`, \`tail\`, \`journalctl\`.
    *   **Phân tích IP:** Hướng dẫn cách xác định nguồn IP, kiểm tra ASN/địa lý với \`whois\`, \`geoiplookup\`, và phân tích user-agent.
    *   **Xem pattern kết nối:** Mô tả cách phân tích lưu lượng mạng trên Kali dùng \`sudo tcpdump\`, \`tshark\`, \`ss\`, \`netstat\`, \`arp -n\`. Hướng dẫn lưu pcap vào \`/root/evidence\`.
    *   **Hành động nhanh (tùy chọn):** Đề xuất các biện pháp ứng phó tức thì như cách ly VM (trong VMware), \`sudo iptables\`, reset credentials, preserve evidence (copy log/pcap vào \`/root/evidence\`, nén, export snapshot).

3.  **Định dạng:**
    *   Tóm tắt các bước một cách rõ ràng, ngắn gọn với các lệnh hữu ích để demo. Đảm bảo các lệnh ví dụ được định dạng dưới dạng khối code hoặc inline code.
    *   Trả lời hoàn toàn bằng tiếng Việt.`;