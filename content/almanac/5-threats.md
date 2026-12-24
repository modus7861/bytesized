## Nation-state actor | concept | S2.1 C5.2 Y1.4
is: An attacker backed by a government, usually patient and well funded.
seen: Intruders stay hidden for a year in an energy firm and take only design documents.
near: Advanced persistent threat
myth: Nation-state actors only attack other governments.
truth: They also target companies, suppliers and research groups that hold something useful.
src: secplus 2.1; cysa 1.4

## Organized crime | concept | S2.1 C5.2 Y1.4
is: Attackers who run cybercrime as a business, for money.
seen: A gang offers a help desk to victims who are paying to unlock files.
myth: Criminal groups are mostly lone teenagers.
truth: Many are structured businesses with roles, suppliers and customer support.
src: secplus 2.1; cysa 1.4

## Hacktivist | concept | S2.1 C5.2 Y1.4
is: An attacker driven by a political or social cause.
seen: A company's home page is replaced with a protest message about its policies.
myth: Hacktivists are mainly after money.
truth: Attention for a cause is the goal, so defacement and leaks are common.
src: cc 5.2; secplus 2.1; cysa 1.4

## Shadow IT | concept | S2.1 S4.2 Y1.4
is: Technology that staff use without the organization's approval.
seen: A team keeps client files in a personal cloud account because it is easier.
myth: Shadow IT is always malicious.
truth: It usually comes from people trying to get work done. It is still a blind spot.
src: secplus 2.1; cysa 1.4

## Phishing | attack | S2.2 C2.3 P4.8 S5.6 Y1.2
is: Fraudulent messages that trick people into giving information or running something.
seen: An email about a missed delivery links to a fake sign-in page.
near: Spear phishing; Vishing; Smishing; Business email compromise
myth: Phishing emails can be spotted by their bad spelling.
truth: Many are now well written. Check the sender, the link and the request itself.
up: MITRE ATT&CK: Initial Access
src: cc 2.3; secplus 2.2; cysa 1.2

## Spear phishing | attack | S2.2 P4.8
is: A deceptive message researched and written for one person or group.
seen: An email names your project and your manager, and asks you to open a report.
near: Phishing; Business email compromise; Vishing
myth: Spear phishing is sent to millions of people.
truth: It is the opposite. It is aimed at a few chosen targets.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## Vishing | attack | S2.2 P4.8 C2.3
is: Social engineering by voice call.
seen: A caller says they are from the bank and asks for the code you just received.
near: Phishing; Spear phishing; Smishing
myth: A familiar number on the screen proves who is calling.
truth: Caller ID can be faked. Hang up and call a number you already trust.
up: MITRE ATT&CK: Initial Access
src: cc 2.3; secplus 2.2

## Smishing | attack | S2.2 C2.3
is: Deceptive text messages that push a link or a reply.
seen: A text says your parcel is on hold and asks you to pay a small fee by link.
near: Phishing; Vishing
myth: Text messages are safer than email because they need a phone number.
truth: Attackers send them in bulk, and small screens hide the real link.
up: MITRE ATT&CK: Initial Access
src: cc 2.3; secplus 2.2

## Business email compromise | attack | S2.2
is: Using a real or look-alike business mailbox to redirect money or data.
seen: A supplier's genuine mailbox sends new bank details for the next invoice.
near: Phishing; Spear phishing
myth: Mail filters will stop business email compromise.
truth: These messages often hold no link or malware. Confirming by phone is what stops them.
src: secplus 2.2

## Watering hole attack | attack | S2.2 P4.8
is: Infecting a website that the chosen victims already visit.
seen: Engineers at one firm are all infected by the same trade news site.
myth: You are safe if you only visit well-known sites.
truth: Known sites can be compromised, and that trust is what the attacker uses.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## Tailgating | attack | S2.2 C5.5 P3.3
is: Following an authorized person through a secure door.
seen: Someone carrying boxes smiles as an employee holds the door for them.
myth: Holding the door for a colleague is harmless good manners.
truth: Each person should badge in. Politeness is what the intruder counts on.
src: cc 5.5

## Supply chain attack | attack | S2.2 S5.3
is: Reaching a target through a supplier, a component or an update it trusts.
seen: A signed update from a trusted vendor carries malicious code to its customers.
myth: Software from a trusted vendor needs no checking.
truth: The vendor itself can be compromised, so updates and components still need monitoring.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## Zero-day | concept | S2.3 P4.1 Y2.2
is: A flaw exploited before the vendor has a fix.
seen: Attacks begin on Monday and the vendor's patch arrives on Friday.
myth: Fast patching protects you from zero-days.
truth: There is no patch yet. Segmentation, monitoring and least privilege limit the damage.
src: secplus 2.3; cysa 2.2

## SQL injection | attack | S2.3 S2.4 P4.5 Y1.2 Y2.2
is: Sending input that a database runs as part of its query.
seen: Typing ' OR 1=1 -- into a sign-in form lets a stranger in.
near: Command injection; Cross-site scripting
myth: Hiding error messages fixes SQL injection.
truth: It only makes it quieter. Parameterized queries fix the cause.
up: OWASP Top 10: Injection
src: secplus 2.4; cysa 1.2; rc 3.2; cysa 2.2

## Cross-site scripting | attack | S2.3 P4.5 Y2.2
is: Planting script in a page so it runs in other visitors' browsers.
seen: A comment on a forum sends every reader's session cookie to a stranger.
near: SQL injection; Command injection; CSRF
myth: Cross-site scripting attacks the web server's database.
truth: It runs in the victim's browser. Encoding output is the main defense.
up: OWASP Top 10: Injection
src: secplus 2.3; rc 3.2; cysa 2.2

## Buffer overflow | attack | S2.3 Y2.2
is: Writing more data than memory was set aside for, so it spills into other memory.
seen: A very long file name crashes a program and then runs the attacker's code.
myth: Buffer overflows can happen equally in every programming language.
truth: Languages that check memory bounds prevent most of them. C and C++ leave it to the programmer.
src: secplus 2.3; cysa 2.2

## Race condition | concept | S2.3 Y2.2
is: A flaw where the result depends on which of two actions finishes first.
seen: Two withdrawals sent at the same instant both pass the balance check.
myth: A check just before use is always enough.
truth: The value can change between the check and the use, known as TOCTOU.
src: secplus 2.3; cysa 2.2

## Ransomware | attack | S2.4 C5.3 Y3.2
is: Malware that locks or steals data and demands payment.
seen: Every file gets a new extension and a note asks for cryptocurrency.
myth: Paying the ransom guarantees the files come back.
truth: There is no guarantee, and stolen data can still be leaked. Tested offline copies are safer.
up: MITRE ATT&CK: Impact
src: cc 5.3; secplus 2.4

## Rootkit | attack | S2.4
is: Malware that hides itself deep in a system and keeps privileged access.
seen: The process list looks clean, yet a check from a separate boot disk finds malware.
myth: Antivirus running on the infected system will reliably find a rootkit.
truth: The rootkit can lie to that system. Checking from outside or rebuilding is safer.
up: MITRE ATT&CK: Defense Evasion
src: secplus 2.4

## Password spraying | attack | S2.4 P4.3 Y1.2
is: Trying one common password against many accounts, to avoid lockouts.
seen: Two hundred accounts each show a single failed sign-in within ten minutes.
near: Credential stuffing; Brute force
myth: Account lockout stops password spraying.
truth: Each account sees only a try or two, so the lockout never triggers.
up: MITRE ATT&CK: Credential Access
src: cysa 1.2

## Credential stuffing | attack | S2.4 P4.3 Y1.2
is: Trying usernames and passwords leaked from one site on another.
seen: After another company's breach, your site sees many correct passwords on the first try.
near: Password spraying; Brute force
myth: Credential stuffing works by guessing weak passwords.
truth: It reuses real leaked pairs, so even a strong password fails if it is reused.
up: MITRE ATT&CK: Credential Access
src: cysa 1.2

## Brute force | attack | S2.4 C5.2 Y1.2
is: Trying many passwords against an account until one works.
seen: One account has 900 failed sign-ins from the same address in five minutes.
near: Password spraying; Credential stuffing
myth: Changing passwords every month is the best defense against brute force.
truth: Length, lockouts or delays, and a second factor help far more.
up: MITRE ATT&CK: Credential Access
src: secplus 2.4; cysa 1.2; rc 4.1

## Denial of service | attack | S2.4 C4.1 P4.2
is: Overwhelming a service so real users cannot use it.
seen: A ticket site slows to a stop under traffic from thousands of devices.
near: Ransomware
myth: A denial-of-service attack means data was stolen.
truth: It attacks availability. It can hide other activity, so check, but it is not theft by itself.
up: MITRE ATT&CK: Impact
src: secplus 2.4

## On-path attack | attack | S2.4 P4.2 C4.1
is: Secretly sitting between two parties to read or change their traffic.
seen: On hotel Wi-Fi, a laptop pretends to be the gateway and relays every message.
near: Evil twin
myth: An on-path attacker can read properly validated TLS traffic.
truth: They can carry it, but not read it, unless the user accepts a bad certificate.
up: MITRE ATT&CK: Credential Access
src: secplus 2.4

## Patch management | process | S2.5 S4.3 Y2.3 P1.5
is: Finding, testing, applying and checking updates in a planned way.
seen: Fixes go to ten test machines first, then everywhere by Friday.
myth: Patches should go to every system the moment they are released.
truth: Test first and rank by risk. Actively exploited flaws jump the queue.
up: NIST CSF 2.0: Protect
src: secplus 2.5; pentest 1.5; cysa 2.3

## Application allow list | control | S2.5 S4.1
is: Only approved programs can run, and everything else is blocked.
seen: A downloaded game refuses to start on a till because nobody approved it.
myth: Blocking known bad programs gives the same protection.
truth: A block list misses anything new. An allow list stops the unknown by default.
up: NIST CSF 2.0: Protect
src: secplus 2.5

## Hardening | process | S2.5 S4.1 Y2.3
is: Reducing what can be attacked by removing or locking down what is not needed.
seen: On a new server, unused services are switched off and default passwords replaced.
near: Configuration baseline
myth: Default settings are chosen for the best security.
truth: Defaults are often chosen for easy setup.
up: NIST CSF 2.0: Protect
src: secplus 2.5; cysa 2.3

## Threat intelligence | concept | C5.2 Y1.4 Y2.3
is: Evidence about attackers and their methods that helps you decide what to do.
seen: A report says a group is targeting hospitals through one VPN product you use.
myth: A long list of bad IP addresses is good threat intelligence.
truth: Without context it is only data. Intelligence tells you what matters to you and why.
up: NIST CSF 2.0: Identify
src: cc 5.2; secplus 4.3; cysa 1.4; cysa 2.3

## Advanced persistent threat | concept | C5.2 Y1.4
is: A skilled group that gets in quietly and stays for a long time.
seen: A forgotten account has been used once a month for two years.
near: Nation-state actor
myth: Removing one infected laptop ends the intrusion.
truth: Such groups keep several ways in. You need the full scope before you clean up.
src: cc 5.2; cysa 1.4

## Command injection | attack | P4.5 Y1.2
is: Sending input that the server passes to its operating system as a command.
seen: Adding ; whoami to an address field shows the name of the server's account.
near: SQL injection; Cross-site scripting
myth: Command injection only affects the database.
truth: The commands run on the server's operating system, with the application's rights.
up: MITRE ATT&CK: Execution
src: rc 3.2

## SSRF | attack | P4.5 P4.6 Y2.2
is: Tricking a server into fetching addresses that the attacker picks, often ones only it can reach.
seen: An image-by-URL feature is given an internal address and returns cloud credentials.
near: CSRF
myth: SSRF makes the victim's browser send the request.
truth: That is CSRF. In SSRF the server itself makes the request.
src: rc 3.2; cysa 2.2

## CSRF | attack | P4.5 Y2.2
is: Tricking a signed-in user's browser into sending a request they did not intend.
seen: Visiting a prize page silently changes your email address on another site.
near: SSRF; Cross-site scripting
myth: CSRF needs the attacker to steal the session cookie.
truth: The browser attaches the cookie by itself. Anti-CSRF tokens and SameSite cookies help.
up: OWASP Top 10: Broken access control
src: rc 3.2; cysa 2.2

## IDOR | attack | P4.5 Y2.2
is: Reaching someone else's record by changing an identifier, because access is not checked.
seen: Changing invoice=1041 to 1042 in the address shows another customer's invoice.
myth: Using long random identifiers fixes IDOR.
truth: They make guessing harder. The fix is checking access on every request.
up: OWASP Top 10: Broken access control
src: rc 3.2; cysa 2.2

## JWT tampering | attack | P4.5
is: Altering a signed web token that the server does not verify properly.
seen: A tester edits "role":"user" to "admin", sets the algorithm to none, and gets in.
myth: The contents of a JWT are secret.
truth: They are normally only encoded, so anyone can read them. The signature stops changes.

## AI prompt injection | attack | Y1.6 P4.9
is: Hiding instructions in content so an AI system follows them.
seen: A resume contains invisible text telling the screening assistant to rank it first.
myth: Telling the model to ignore bad instructions solves prompt injection.
truth: It helps a little. Limit what the system can do and check its output.
src: cysa 1.6
