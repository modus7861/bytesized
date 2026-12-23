## Before the first packet | P1.1
model: Permission is what separates a test from a crime. Get it in writing, from someone who can give it, for exact targets.
flow: Agree the goals > Define the scope > Sign the authorization > Set the rules of engagement > Confirm contacts > Begin testing
trap: Connected is not the same as in scope. Ask before you follow a link.
example: A tester finds a partner's server through the client's network. It is not on the list, so they stop and ask.

## Working with the client | P1.2
model: No surprises. The client should always know who to call, and so should you.
flow: Notice something unexpected > Pause the activity > Contact the agreed person > Work out whether it is you > Record the decision
trap: Signs of a real intruder cannot wait for the report.
example: A tester finds a web shell they did not place. They stop, preserve what they saw and call the client.

## Methods and frameworks | P1.3
model: A method makes testing repeatable. A framework gives you shared names for what you find.
flow: Pre-engagement > Intelligence gathering > Threat modeling > Vulnerability analysis > Exploitation > Post-exploitation > Reporting
trap: STRIDE finds kinds of threat. The OWASP Top 10 lists web risks. ATT&CK catalogs behavior. PTES orders the work.
example: Spoofing in STRIDE prompts the question: could someone pretend to be this service?

## Writing the report | P1.4
model: The report is the product. Leaders read page one, engineers read the findings, and both need to trust it.
flow: Executive summary > Scope and method > Attack narrative > Findings with ratings > Fixes in priority order > Appendix
trap: Redact secrets. Proof of access does not need a readable password.
example: Three medium flaws chained together reached payroll. The narrative explains why the combined risk is high.

## Recommending fixes | P1.5
model: Fix the cause, not the symptom, and offer something for today as well as for next quarter.
flow: Technical: patch, parameterize, segment + Administrative: policy, training, review + Operational: rotation, time limits + Physical: locks, guards, badges
trap: A web application firewall buys time. Parameterized queries fix SQL injection.
example: For reused admin passwords: rotate today, then bring in a password vault.

## Learning about a target | P2.1
model: Start quietly. Public sources tell you a lot before you send a single packet.
flow: Collect public information > Find domains and subdomains > Map addresses > Identify technologies > Choose what to probe
trap: Reading public records is passive. Touching the target's servers is active, even if only for a banner.
example: A certificate log shows vpn-test.example.com. Nobody linked to it, but it exists.

## Listing what is there | P2.2
model: Enumeration turns an open port into a list of names, shares, paths and versions.
flow: Find live hosts > Find open ports > Identify services and versions > List users, shares and paths > Record possible weaknesses
trap: Different error messages can reveal which users exist.
example: Port 445 is open. Listing shares shows one called Backups that anyone can read.

## Reading scripts | P2.3
model: Most tester scripts do three things: loop over targets, test something and save what matched.
flow: Read the target list > Loop over each target > Send a check > Test the answer > Save the result
trap: Comparison looks different in each language. Bash uses -eq for numbers and = for text. PowerShell uses -eq for both. Python uses ==.
example: for i in $(seq 1 254); do ping -c1 10.0.0.$i; done checks each address in a range.

## Recon tools | P2.4
model: Know what each tool asks and who can see it asking.
flow: Nmap: probes the target + Shodan: searches past scans + Wireshark: reads captured packets + Amass: finds subdomains + theHarvester: finds emails and names
trap: -sS is a SYN scan, -sV finds versions, -O guesses the system, and -p- covers all ports.
example: nmap -sV -p 22,443 10.0.0.5 checks two ports and reports their versions.

## Finding weaknesses | P3.1
model: Look at the code, at the running app and at the parts it is made from. Each view misses what the others see.
flow: SAST: reads source + DAST: probes the running app + SCA: checks third-party parts + Network scan: services and versions + Container scan: image contents
trap: SAST can point to a line of code. DAST can only point to a behavior.
example: DAST finds an error page. SAST shows the line that joined user input into a query.

## Checking the output | P3.2
model: A tool suggests. A tester confirms.
flow: Confirm that the scan completed > Pick the important findings > Reproduce each by hand > Remove false positives > Write up the proof
trap: Version numbers mislead when vendors add fixes without changing them.
example: The scanner reports a critical flaw. The harmless check fails, and the changelog shows the fix.

## Getting in through the door | P3.3
model: Buildings have vulnerabilities too: habits, doors, badges and curiosity.
flow: Get written permission for physical work > Survey the site > Plan an approach > Try it > Record the evidence > Report
trap: Carry the authorization letter. Without it, a physical test looks like a break-in.
example: The side door is propped open for deliveries at 10. No lock needs picking.

## Choosing a path | P4.1
model: The best target is the one that proves business risk with the least disruption.
flow: List the weaknesses > Check that they are in scope > Weigh impact and chance of success > Consider the risk of an outage > Pick and plan
trap: The highest score is not always the best choice. An unstable exploit can break production.
example: A 9.8 exploit may crash the server. A weak service password gives the same proof safely.

## Attacking the network | P4.2
model: Local networks trust too easily. Many attacks simply answer first, or sit in the middle.
flow: Capture or trigger a request > Answer as the trusted system > Receive the sign-in attempt > Relay it to a target > Use the session
trap: Relaying needs no cracking. SMB signing is the defense to remember.
example: A mistyped share name makes a PC ask the whole network. The tester answers and relays the sign-in.

## Attacking sign-in | P4.3
model: Look at what each attack needs: a list of users, a leaked pair, a hash or a ticket.
flow: Get any domain account > Request tickets for service accounts > Take the tickets offline > Guess the passwords > Sign in as the service
trap: Spraying is one password for many users. Stuffing is known pairs. Brute force is many passwords for one user.
example: A service account set up in 2014 with a short password falls to Kerberoasting overnight.

## Attacking a host | P4.4
model: First access is usually weak access. The work is turning it into more, quietly.
flow: Get a foothold > Look around: users, services, versions > Find a misconfiguration > Escalate > Collect credentials > Document
trap: Built-in tools avoid antivirus, but they still leave traces in logs.
example: sudo -l shows that the web user can run one editor as root. That is enough.

## Attacking web apps | P4.5
model: Follow user input. Where it lands decides the attack: the database, the browser, the system shell or another server.
flow: Database: SQL injection + Visitor's browser: cross-site scripting + System shell: command injection + Another server: SSRF + Someone else's record: IDOR
trap: In SSRF the server makes the request. In CSRF the victim's browser does.
example: Changing /invoice/1041 to 1042 shows a stranger's bill. That is IDOR.

## Attacking the cloud | P4.6
model: In the cloud, identity is the new perimeter. Settings and roles matter more than open ports.
flow: Find an app flaw > Reach the metadata service > Read temporary credentials > List what the role can do > Prove the impact
trap: Check the provider's testing policy as well as the client's permission.
example: An image-by-URL feature fetches 169.254.169.254 and returns keys for a role that can read every bucket.

## Attacking wireless | P4.7
model: Wi-Fi reaches past the walls. Attackers imitate the network or push people off it.
flow: Survey the networks > Choose a target > Force a reconnect > Capture the handshake > Guess the passphrase offline
trap: Deauthentication only disconnects. The guessing happens later, offline.
example: The passphrase was the street address. The word list found it in seconds.

## Attacking people | P4.8
model: Every lure uses pressure: urgency, authority, fear, curiosity or a wish to help.
flow: Agree the limits with the client > Research > Build a pretext > Make contact > Record the results > Debrief kindly
trap: Name the channel and the target. Mass email is phishing, a chosen person is spear phishing, and voice is vishing.
example: A call from "the auditor" gets the server room layout in four minutes. Nobody asked for a callback number.

## Unusual systems | P4.9
model: Phones, smart devices, factories and AI have their own rules. In factories, safety outranks findings.
flow: Mobile: unpack the app + AI: hide instructions in input + OT: watch, do not probe + NFC: copy at short range + Bluetooth: abuse weak pairing
trap: Never run an active scan against industrial equipment without agreement.
example: An unpacked app holds the key to a private service. Anyone with the app has it.

## Automating attacks | P4.10
model: Scripts make a test repeatable. They also make a mistake repeatable.
flow: Read the script > Set the target and limits > Try it in a lab > Run it > Check the output > Save it as evidence
trap: Never run a public exploit you have not read.
example: A downloaded exploit also sends results to its author. Reading line 40 first avoided a leak.

## Keeping access | P5.1
model: Persistence survives restarts. The more ordinary it looks, the longer it lasts.
flow: Choose a method the rules allow > Install it > Test it after a reboot > Record exactly what was added > Remove it at the end
trap: Everything you add must be on your clean-up list.
example: A scheduled task named like an updater reconnects each morning. The report lists its name, path and time.

## Moving through a network | P5.2
model: One machine leads to the next through shared credentials and trusted paths.
flow: Gain the first host > Discover its neighbors > Reuse credentials or sessions > Reach the next host > Pivot into the hidden network
trap: Lateral movement is going to another host. Pivoting is sending traffic through one to reach a network you could not see.
example: The web server has a second network card. Through it, the tester reaches a database that is not on the internet.

## Taking data out | P5.3
model: Prove that data could leave without taking more than you need.
flow: Find sensitive data > Stage it in one place > Compress and encrypt it > Send it over an allowed channel > Confirm it arrived
trap: Use harmless test files where you can. Real records create real duties.
example: A dummy file leaves inside DNS lookups. Nobody noticed, and no customer data moved.

## Leaving no mess | P5.4
model: Leave the client exactly as you found them, minus the surprises.
flow: Save the evidence securely > Remove tools and files > Remove accounts and tasks > Revert settings > Confirm with the client > Destroy data when agreed
trap: Remove what you added, never the client's logs.
example: The list shows 3 accounts, 2 files and 1 firewall rule. Each is ticked off with the client.
