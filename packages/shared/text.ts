/** Wording helpers, so every client writes terms the same way. tests/copy.test.ts checks the result. */
const NAMES = new Set("Aircrack-ng Android Bash Binwalk Bluetooth GoPhish Google Hashcat Hydra John Kerberos Kismet Linux Maltego Masscan Metasploit Nessus Nikto Nmap Proxychains Python Shodan Suricata Whois Wi-Fi Windows Wireshark Zeek Zigbee".split(" "));
const AS_IS = new Set(["theHarvester", "tcpdump"]); // written this way by their makers
const small = (s: string) => (/^[A-Z][a-z]/.test(s) && !NAMES.has(s.split(/[\s,.:]/)[0]) ? s[0].toLowerCase() + s.slice(1) : s);
/** The start of a sentence used in the middle of another one. */
export const midSentence = small;
/** A term in the middle of a sentence. Names keep their capitals: Wireshark, OpenID Connect, Cyber Kill Chain. */
export const midTerm = (s: string) => (/^\S*[a-z][A-Z]/.test(s) || /\s[A-Z][a-z]/.test(s) ? s : small(s));
/** A label on its own: "zero trust" becomes "Zero trust". */
export const label = (s: string) => (AS_IS.has(s.split(" ")[0]) ? s : s.charAt(0).toUpperCase() + s.slice(1));
