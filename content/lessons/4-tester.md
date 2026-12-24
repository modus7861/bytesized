## Before the first packet | P1.1
model: Permission is what separates a test from a crime. Get it in writing, from someone who can give it, for exact targets.
flow: Agree the goals > Define the scope > Sign the authorization > Set the rules of engagement > Confirm contacts > Begin testing
trap: Connected is not the same as in scope. Ask before you follow a link.
example: A tester finds a partner's server through the client's network. It is not on the list, so they stop and ask.
point: Never touch an out-of-scope system, even if the flaw looks critical.
point: An MSA sets the general terms, a statement of work the project, and an NDA the secrecy.
point: Check that the client owns every address in the range.
point: A cloud provider's own rules apply as well as the client's permission.
src: pentest 1.1

## Working with the client | P1.2
model: No surprises. The client should always know who to call, and so should you.
flow: Notice something unexpected > Pause the activity > Contact the agreed person > Work out whether it is you > Record the decision
trap: Signs of a real intruder cannot wait for the report.
example: A tester finds a web shell they did not place. They stop, preserve what they saw and call the client.
point: If you find a real attacker, pause and call the agreed contact at once.
point: Peer review removes false positives before the client sees them.
point: Look for the root cause, not only the symptom.
point: Send reports only through protected channels.
src: pentest 1.2

## Methods and frameworks | P1.3
model: A method makes testing repeatable. A framework gives you shared names for what you find.
flow: Pre-engagement > Intelligence gathering > Threat modeling > Vulnerability analysis > Exploitation > Post-exploitation > Reporting
trap: STRIDE finds kinds of threat. The OWASP Top 10 lists web risks. ATT&CK catalogs behavior. PTES orders the work.
example: Spoofing in STRIDE prompts the question: could someone pretend to be this service?
point: PTES has seven phases. OSSTMM focuses on measurable results.
point: STRIDE finds kinds of threats. DREAD scores them. OCTAVE looks at the whole organization.
point: The Purdue Model describes industrial networks, and MASVS covers mobile apps.
point: CREST accredits testing companies and testers.
src: pentest 1.3

## Writing the report | P1.4
model: The report is the product. Leaders read page one, engineers read the findings, and both need to trust it.
flow: Executive summary > Scope and method > Attack narrative > Findings with ratings > Fixes in priority order > Appendix
trap: Redact secrets. Proof of access does not need a readable password.
example: Three medium flaws chained together reached payroll. The narrative explains why the combined risk is high.
point: The executive summary has business risk and no jargon.
point: Each finding needs the host, the rating, the steps and the proof.
point: State the limits of the test, so nobody assumes more was covered.
point: Redact personal data and passwords in screenshots.
src: pentest 1.4

## Recommending fixes | P1.5
model: Fix the cause, not the symptom, and offer something for today as well as for next quarter.
flow: Technical: patch, parameterize, segment + Administrative: policy, training, review + Operational: rotation, time limits + Physical: locks, guards, badges
trap: A web application firewall buys time. Parameterized queries fix SQL injection.
example: For reused admin passwords: rotate today, then bring in a password vault.
point: Sort fixes into technical, administrative, operational and physical.
point: Give a quick fix for now and a lasting one for later.
point: MFA answers spraying and stuffing. Input handling answers injection.
point: Move secrets out of code and into a vault.
src: pentest 1.5

## Learning about a target | P2.1
model: Start quietly. Public sources tell you a lot before you send a single packet.
flow: Collect public information > Find domains and subdomains > Map addresses > Identify technologies > Choose what to probe
trap: Reading public records is passive. Touching the target's servers is active, even if only for a banner.
example: A certificate log shows vpn-test.example.com. Nobody linked to it, but it exists.
point: Passive work leaves no trace on the target. Active work does.
point: MX shows mail servers, TXT often shows vendors and CNAME shows aliases.
point: Search engines and Shodan hold results that others already collected.
point: Social media reveals names, roles and email formats.
point: Certificate records list names that nobody links to.
src: rc 2.1

## Listing what is there | P2.2
model: Enumeration turns an open port into a list of names, shares, paths and versions.
flow: Find live hosts > Find open ports > Identify services and versions > List users, shares and paths > Record possible weaknesses
trap: Different error messages can reveal which users exist.
example: Port 445 is open. Listing shares shows one called Backups that anyone can read.
point: Enumerate SMB, SNMP, SMTP and FTP, because they reveal users and shares.
point: A zone transfer that works hands you the whole DNS map.
point: Directory brute forcing finds pages that no menu shows.
point: Versions point to known flaws, so record them.
src: rc 2.2

## Reading scripts | P2.3
model: Most tester scripts do three things: loop over targets, test something and save what matched.
flow: Read the target list > Loop over each target > Send a check > Test the answer > Save the result
trap: Comparison looks different in each language. Bash uses -eq for numbers and = for text. PowerShell uses -eq for both. Python uses ==.
example: The loop for i in $(seq 1 254); do ping -c1 10.0.0.$i; done checks each address in a range.
point: Find the inputs, the loop, the test and the output.
point: Check where a script sends data before you run it.
point: Change one thing at a time when you adapt a script.
point: Test it against your own lab machine first.

## Recon tools | P2.4
model: Know what each tool asks and who can see it asking.
flow: Nmap: probes the target + Shodan: searches past scans + Wireshark: reads captured packets + Amass: finds subdomains + theHarvester: finds emails and names
trap: -sS is a SYN scan, -sV finds versions, -O guesses the system, and -p- covers all ports.
example: Running nmap -sV -p 22,443 10.0.0.5 checks two ports and reports their versions.
point: -sS is a half-open scan, -sV finds versions, -O guesses the system and -A does several at once.
point: Masscan is fast and shallow. Nmap is slower and detailed.
point: Burp Suite and OWASP ZAP sit between you and the web app.
point: Kismet listens to wireless networks without joining.
src: rc 8.1

## Finding weaknesses | P3.1
model: Look at the code, at the running app and at the parts it is made from. Each view misses what the others see.
flow: SAST: reads source + DAST: probes the running app + SCA: checks third-party parts + Network scan: services and versions + Container scan: image contents
trap: SAST can point to a line of code. DAST can only point to a behavior.
example: DAST finds an error page. SAST shows the line that joined user input into a query.
point: Nessus and OpenVAS check systems. Nikto checks web servers.
point: Default passwords, open ports and missing patches are the most common findings.
point: Composition analysis checks the libraries that an app is built from.
point: A credentialed scan sees what an outsider cannot.
src: rc 3.1

## Checking the output | P3.2
model: A tool suggests. A tester confirms.
flow: Confirm that the scan completed > Pick the important findings > Reproduce each by hand > Remove false positives > Write up the proof
trap: Version numbers mislead when vendors add fixes without changing them.
example: The scanner reports a critical flaw. The harmless check fails, and the changelog shows the fix.
point: Verify a finding by hand before you report it.
point: A scanner that could not sign in proves very little.
point: Say how you confirmed each finding.
src: rc 3.3

## Getting in through the door | P3.3
model: Buildings have vulnerabilities too: habits, doors, badges and curiosity.
flow: Get written permission for physical work > Survey the site > Plan an approach > Try it > Record the evidence > Report
trap: Carry the authorization letter. Without it, a physical test looks like a break-in.
example: The side door is propped open for deliveries at 10. No lock needs picking.
point: Social skill opens more doors than lock picks.
point: A badge can be copied from a short distance.
point: A dropped USB drive tests curiosity.
point: Always carry the signed authorization.

## Choosing a path | P4.1
model: The best target is the one that proves business risk with the least disruption.
flow: List the weaknesses > Check that they are in scope > Weigh impact and chance of success > Consider the risk of an outage > Pick and plan
trap: The highest score is not always the best choice. An unstable exploit can break production.
example: A 9.8 exploit may crash the server. A weak service password gives the same proof safely.
point: Pick targets by value, chance of success and risk of an outage.
point: A published exploit still needs testing in a lab.
point: Stay in scope, even when a better path lies outside it.

## Attacking the network | P4.2
model: Local networks trust too easily. Many attacks simply answer first, or sit in the middle.
flow: Capture or trigger a request > Answer as the trusted system > Receive the sign-in attempt > Relay it to a target > Use the session
trap: Relaying needs no cracking. SMB signing is the defense to remember.
example: A mistyped share name makes a PC ask the whole network. The tester answers and relays the sign-in.
point: A relay passes on a login. It does not crack anything.
point: Search, use, set and run is the usual order in Metasploit.
point: Default credentials are worth checking first.
src: rc 4.2

## Attacking sign-in | P4.3
model: Look at what each attack needs: a list of users, a leaked pair, a hash or a ticket.
flow: Get any domain account > Request tickets for service accounts > Take the tickets offline > Guess the passwords > Sign in as the service
trap: Spraying is one password for many users. Stuffing is known pairs. Brute force is many passwords for one user.
example: A service account set up in 2014 with a short password falls to Kerberoasting overnight.
point: Hydra guesses online and can lock accounts. Hashcat works offline and cannot.
point: Dictionary uses a list, rules change the list, and brute force tries everything.
point: Pass-the-hash uses the hash itself, with no cracking.
src: rc 4.3

## Attacking a host | P4.4
model: First access is usually weak access. The work is turning it into more, quietly.
flow: Get a foothold > Look around: users, services, versions > Find a misconfiguration > Escalate > Collect credentials > Document
trap: Built-in tools avoid antivirus, but they still leave traces in logs.
example: Running sudo -l shows that the web user can run one editor as root. That is enough.
point: On Windows, check service paths, service rights, tasks and tokens.
point: On Linux, check SUID files, sudo rules, cron jobs and the kernel version.
point: Look before you exploit, because many paths need no exploit at all.
src: rc 5.1

## Attacking web apps | P4.5
model: Follow user input. Where it lands decides the attack: the database, the browser, the system shell or another server.
flow: Database: SQL injection + Visitor's browser: cross-site scripting + System shell: command injection + Another server: SSRF + Someone else's record: IDOR
trap: In SSRF the server makes the request. In CSRF the victim's browser does.
example: Changing /invoice/1041 to 1042 shows a stranger's bill. That is IDOR.
point: SQL injection comes in union, error-based and blind forms.
point: XSS can be stored, reflected or DOM-based.
point: Local inclusion reads files on the server. Remote inclusion brings in outside code.
point: IDOR is a missing permission check on a reference you can change.
src: rc 3.2

## Attacking the cloud | P4.6
model: In the cloud, identity is the new perimeter. Settings and roles matter more than open ports.
flow: Find an app flaw > Reach the metadata service > Read temporary credentials > List what the role can do > Prove the impact
trap: Check the provider's testing policy as well as the client's permission.
example: An image-by-URL feature fetches 169.254.169.254 and returns keys for a role that can read every bucket.
point: Public storage and excessive permissions are the most common findings.
point: Stolen role credentials work from anywhere until they expire.
point: Testing the provider's own systems is off limits.
src: rc 6.2

## Attacking wireless | P4.7
model: Wi-Fi reaches past the walls. Attackers imitate the network or push people off it.
flow: Survey the networks > Choose a target > Force a reconnect > Capture the handshake > Guess the passphrase offline
trap: Deauthentication only disconnects. The guessing happens later, offline.
example: The passphrase was the street address. The word list found it in seconds.
point: Aircrack-ng captures and cracks. Kismet finds networks.
point: An evil twin copies a name to make users connect.
point: Long passphrases make captured handshakes useless.
src: rc 8.1

## Attacking people | P4.8
model: Every lure uses pressure: urgency, authority, fear, curiosity or a wish to help.
flow: Agree the limits with the client > Research > Build a pretext > Make contact > Record the results > Debrief kindly
trap: Name the channel and the target. Mass email is phishing, a chosen person is spear phishing, and voice is vishing.
example: A call from "the auditor" gets the server room layout in four minutes. Nobody asked for a callback number.
point: GoPhish runs campaigns, and the Social-Engineer Toolkit builds the lures.
point: Measure reports as well as clicks.
point: Never use a lure that could cause real distress.
src: rc 8.1

## Unusual systems | P4.9
model: Phones, smart devices, factories and AI have their own rules. In factories, safety outranks findings.
flow: Mobile: unpack the app + AI: hide instructions in input + OT: watch, do not probe + NFC: copy at short range + Bluetooth: abuse weak pairing
trap: Never run an active scan against industrial equipment without agreement.
example: An unpacked app holds the key to a private service. Anyone with the app has it.
point: MQTT, Zigbee and other device protocols often run without encryption.
point: UART and JTAG are ways to talk to a chip on the board.
point: Mobile apps often store tokens or keys in the open.
point: Listen first on industrial networks.
src: rc 6.1

## Automating attacks | P4.10
model: Scripts make a test repeatable. They also make a mistake repeatable.
flow: Read the script > Set the target and limits > Try it in a lab > Run it > Check the output > Save it as evidence
trap: Never run a public exploit you have not read.
example: A downloaded exploit also sends results to its author. Reading line 40 first avoided a leak.
point: Automation repeats mistakes as fast as it repeats successes.
point: Limit speed and targets before you start.
point: Save the output, because it is your evidence.

## Keeping access | P5.1
model: Persistence survives restarts. The more ordinary it looks, the longer it lasts.
flow: Choose a method the rules allow > Install it > Test it after a reboot > Record exactly what was added > Remove it at the end
trap: Everything you add must be on your clean-up list.
example: A scheduled task named like an updater reconnects each morning. The report lists its name, path and time.
point: Windows options include run keys, tasks, services and WMI events.
point: Linux options include cron jobs and shell startup files.
point: Record each one, because you must remove it.
src: rc 5.3

## Moving through a network | P5.2
model: One machine leads to the next through shared credentials and trusted paths.
flow: Gain the first host > Discover its neighbors > Reuse credentials or sessions > Reach the next host > Pivot into the hidden network
trap: Lateral movement is going to another host. Pivoting is sending traffic through one to reach a network you could not see.
example: The web server has a second network card. Through it, the tester reaches a database that is not on the internet.
point: Pass-the-hash uses a hash. Pass-the-ticket uses a Kerberos ticket.
point: Port forwarding, SSH tunnels and SOCKS proxies carry traffic through a host you control.
point: PsExec, WinRM and RDP are normal admin tools, so look for unusual use.
src: rc 5.2

## Taking data out | P5.3
model: Prove that data could leave without taking more than you need.
flow: Find sensitive data > Stage it in one place > Compress and encrypt it > Send it over an allowed channel > Confirm it arrived
trap: Use harmless test files where you can. Real records create real duties.
example: A dummy file leaves inside DNS lookups. Nobody noticed, and no customer data moved.
point: Staging gathers the files first. Exfiltration sends them.
point: DNS and HTTPS can hide a transfer in ordinary traffic.
point: Agree beforehand which data you may copy.

## Leaving no mess | P5.4
model: Leave the client exactly as you found them, minus the surprises.
flow: Save the evidence securely > Remove tools and files > Remove accounts and tasks > Revert settings > Confirm with the client > Destroy data when agreed
trap: Remove what you added, never the client's logs.
example: The list shows 3 accounts, 2 files and 1 firewall rule. Each is ticked off with the client.
point: Clean-up is about your own changes, not about hiding from the client.
point: The client confirms that accounts, tools and tasks are gone.
point: Destroy test data as the contract says, and record it.
