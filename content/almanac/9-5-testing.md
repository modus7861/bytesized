## Purdue Model | framework | P1.3 P4.9
is: Splits an industrial network into levels, from the physical process up to the office.
seen: A diagram shows pumps at the bottom, office PCs at the top and strict gates between.
myth: It is for testing websites.
truth: It is for plants and utilities, where layers must stay apart.
src: pentest 1.3

## CREST | framework | P1.3
is: A body that accredits testing companies and certifies testers.
seen: A bank will only hire testers with this accreditation.
near: PTES; OSSTMM
myth: It is a testing tool.
truth: It vouches for people and companies.
src: pentest 1.3

## OWASP MASVS | framework | P1.3 P4.9
is: A checklist of security requirements for mobile apps.
seen: A team checks how an app stores keys on a phone.
near: OWASP Top 10
myth: It covers websites.
truth: The Top 10 covers the web. This one covers mobile.
src: pentest 1.3

## DREAD | framework | P1.3
is: Scores a threat by damage, reproducibility, exploitability, affected users and discoverability.
seen: A team gives each threat five numbers and sorts by the total.
near: STRIDE; CVSS
myth: It finds the threats.
truth: It ranks them. STRIDE helps to find them.
src: pentest 1.3

## OCTAVE | framework | P1.3
is: A method for judging risk across a whole organization.
seen: Business leaders list critical assets and what threatens them.
near: STRIDE
myth: It checks code for flaws.
truth: It is about the organization, not single bugs.
src: pentest 1.3

## Testing window | concept | P1.1
is: The agreed hours in which testing may happen.
seen: Scans run only from 1 to 5 am on weekends.
near: Maintenance window; Rules of engagement
myth: Testing outside it is fine if nobody notices.
truth: Outside it you are not authorized.
src: pentest 1.1

## CIDR range | concept | P1.1 P2.2
is: A block of IP addresses written with a slash, such as 10.0.5.0/24.
seen: A scope sheet lists 256 addresses in one short line.
near: Scope
myth: If it is on the sheet, the client owns all of it.
truth: Check ownership of every address first.
up: OSI model: Layer 3, Network
src: pentest 1.1

## Terms of service | concept | P1.1 P4.6
is: A provider's own rules for using its platform.
seen: A cloud host bans stress tests, whatever the client says.
near: Third-party hosting permission; Rules of engagement
myth: The client's permission is enough.
truth: The provider's rules apply as well.
src: pentest 1.1

## Client acceptance | process | P1.2 P5.4
is: The client's formal sign-off that the work is finished.
seen: The client confirms the report arrived and test accounts are gone.
myth: It means every flaw is fixed.
truth: It means the agreed testing is complete.
src: pentest 1.2

## Mandatory reporting | concept | P1.2
is: A legal duty to report certain crimes, even under a non-disclosure agreement.
seen: A tester finds illegal images and must contact the authorities.
near: Non-disclosure agreement; Critical finding notification
myth: A signed secrecy agreement comes first.
truth: The law overrides the contract.
src: pentest 1.2

## Secure report delivery | process | P1.2 P1.4 Y4.1
is: Sends a test report only through protected channels.
seen: A report goes to a client portal that requires MFA.
myth: Plain email to the right person is fine.
truth: The report is a map for attackers.
src: pentest 1.2; cysa 4.1

## Goal reprioritization | process | P1.2
is: Changes the aim of a test partway through, with agreement.
seen: A tester finds a path to the payment system, and the client agrees to follow it.
near: Scope
myth: The tester can change targets alone.
truth: Changes need the client's approval in writing.
src: pentest 1.2

## Peer review | process | P1.2 P1.4
is: A second expert checks findings before delivery.
seen: A colleague repeats each step and removes two false positives.
near: Finding validation
myth: It is only spelling checks.
truth: It confirms that the findings are real and repeatable.
src: pentest 1.2

## Test limitations | concept | P1.4
is: What the test could not cover, and why.
seen: The report notes that one server was offline all week.
myth: Listing them makes the tester look bad.
truth: Without them, the client assumes everything was checked.
src: pentest 1.4

## Report methodology | concept | P1.4
is: The report section that explains how the test was done.
seen: A page lists the standard, the approach and the tools.
near: Technical findings; Executive summary
myth: It lists the flaws.
truth: Flaws go in the findings. This lets others judge and repeat the work.
src: pentest 1.4

## Secrets management | control | P1.5 S4.1
is: Stores keys and passwords in a protected service instead of in code.
seen: An app fetches its database password from a vault at startup.
near: Password vaulting; Hard-coded secret
myth: A private code repository is safe enough.
truth: Code gets copied. Secrets in it get copied too.
up: NIST CSF 2.0: Protect
src: secplus 4.1; pentest 1.5

## Google dorking | process | P2.1 P2.4
is: Uses advanced search terms to find exposed information.
seen: A search for confidential PDFs on one site turns up a price list.
near: OSINT
myth: It hacks the site.
truth: It only finds what a search engine already indexed.
up: MITRE ATT&CK: Reconnaissance
src: rc 2.1

## theHarvester | tool | P2.1 P2.4
is: Collects emails, names and hosts from public sources.
seen: A tester gets forty staff addresses without touching the company.
near: Maltego; Shodan
myth: It cracks passwords.
truth: It gathers public data only.
up: MITRE ATT&CK: Reconnaissance
src: rc 2.1

## Maltego | tool | P2.1 P2.4
is: Draws links between people, domains and companies.
seen: A graph shows that two brands share one mail server.
near: theHarvester
myth: It scans ports.
truth: It maps relationships from collected data.
up: MITRE ATT&CK: Reconnaissance
src: rc 2.1

## MX record | concept | P2.1
is: The DNS entry that names a domain's mail servers.
seen: A lookup shows that a company's mail is hosted by a cloud provider.
near: TXT record; CNAME record
myth: It lists web servers.
truth: Web servers come from A and AAAA entries.
src: rc 2.1

## TXT record | concept | P2.1
is: A DNS entry with free text, often used for SPF and ownership checks.
seen: A lookup reveals which outside services a company has verified.
near: MX record; CNAME record
myth: It has no use for a tester.
truth: It often names the vendors a company uses.
src: rc 2.1

## CNAME record | concept | P2.1
is: A DNS entry that points one name to another.
seen: The address help.example.com leads to a support vendor's address.
near: MX record; TXT record
myth: It points to an IP address.
truth: That is an A entry. This is an alias.
src: rc 2.1

## SYN scan | process | P2.2 P2.4
is: Finds open ports without completing the connection.
seen: A tester sees many half-open connections in the capture.
near: Nmap; Service enumeration
myth: It cannot be detected.
truth: Modern tools see it. It is only quieter than a full connection.
up: MITRE ATT&CK: Discovery
src: rc 2.2

## Masscan | tool | P2.4
is: Scans huge address ranges for open ports very fast.
seen: One port is checked across a /8 in minutes.
near: Nmap
myth: It gives rich detail on each service.
truth: It is fast and shallow. Nmap gives the detail.

## Burp Suite | tool | P2.4 P3.1 P4.5
is: Sits between the browser and a site to inspect and change requests.
seen: A tester edits a price in a request before it reaches the shop.
near: Nikto
myth: It is only a scanner.
truth: Its core is an intercepting proxy, like OWASP ZAP.
src: rc 8.1

## Nikto | tool | P2.4 P3.1
is: Checks web servers for known problems and risky files.
seen: A scan reports an outdated server and a forgotten test page.
near: Burp Suite
myth: It is stealthy.
truth: It is noisy and easy to spot.
src: rc 8.1

## Nessus | tool | P3.1 S4.4 Y2.1
is: A widely used vulnerability scanner, like OpenVAS.
seen: A report lists 60 missing patches across 20 servers.
near: Nikto; Metasploit
myth: It proves that each flaw can be exploited.
truth: It reports likely flaws. Someone must confirm them.
src: secplus 4.4; rc 3.1; cysa 2.1

## Local file inclusion | attack | P4.5
is: Makes a site load a file from its own server.
seen: Changing page=home to a system path shows the server's user list.
near: Remote file inclusion; Directory traversal
myth: It loads code from another site.
truth: That is remote file inclusion.
src: rc 3.2

## Remote file inclusion | attack | P4.5
is: Makes a site load and run a file from somewhere else.
seen: A page address is given another site's script, and the server runs it.
near: Local file inclusion; SSRF
myth: It only reads local files.
truth: That is the local kind. This one brings in outside code.
src: rc 3.2

## Blind SQL injection | attack | P4.5
is: Reads a database by asking yes or no questions when no data is shown.
seen: A page loads five seconds late whenever the guess is right.
near: SQL injection
myth: No error message means no flaw.
truth: Timing and small changes still leak answers.
up: OWASP Top 10: Injection
src: rc 3.2

## Stored XSS | attack | P4.5
is: A script saved on a site that runs for each visitor.
seen: A comment makes every reader's browser send its cookie away.
near: Reflected XSS; DOM-based XSS; Cross-site scripting
myth: Each victim must click a special link.
truth: That is the reflected kind. This one waits on the page.
up: OWASP Top 10: Injection
src: rc 3.2

## Reflected XSS | attack | P4.5
is: A script in a link that the site echoes back to whoever opens it.
seen: A search link shows a pop-up from code in the address.
near: Stored XSS; DOM-based XSS; Cross-site scripting
myth: It stays on the site.
truth: It lives in the link, so each victim must open it.
up: OWASP Top 10: Injection
src: rc 3.2

## DOM-based XSS | attack | P4.5
is: A script flaw that lives in the page's own browser code.
seen: The server's reply looks clean, but the page writes part of the address into itself.
near: Stored XSS; Reflected XSS; Cross-site scripting
myth: Server logs will show it.
truth: The server may never see the payload.
up: OWASP Top 10: Injection
src: rc 3.2

## File upload flaw | attack | P4.5 P5.1
is: A site that accepts a harmful file and lets it run.
seen: A profile picture is really a script that opens a shell.
near: Web shell
myth: Checking the file name is enough.
truth: Check the type and content, and store files where they cannot run.
up: MITRE ATT&CK: Initial Access

## Metasploit | tool | P4.1 P4.2 P4.10
is: A framework for finding, configuring and running exploits.
seen: A tester searches, selects a module, sets the target and runs it.
near: Nessus
myth: It finds every flaw by itself.
truth: It runs known exploits. Choosing the right one is the tester's job.
src: rc 4.2

## SQLmap | tool | P4.5
is: Automates finding and using SQL injection.
seen: One command lists the tables behind a weak form.
near: SQL injection
myth: It is safe to point at a live database.
truth: It can change or overload data, so agree on limits first.

## Hydra | tool | P4.3
is: Guesses logins against a live service, like Medusa.
seen: A tester tries a word list on an SSH server.
near: Hashcat; John the Ripper; Brute force
myth: It cracks stolen hashes.
truth: It works online. Offline cracking uses Hashcat or John the Ripper.
src: rc 4.3

## Hashcat | tool | P4.3
is: Cracks password hashes offline, using graphics cards.
seen: A stolen file of hashes is tested at billions of guesses a second.
near: John the Ripper; Hydra
myth: It locks accounts.
truth: It never touches the live system.
src: rc 4.3

## John the Ripper | tool | P4.3
is: Cracks password hashes offline and recognizes many formats.
seen: A tester runs a hash file against a word list on their own laptop.
near: Hashcat; Hydra
myth: It attacks live logins.
truth: It works on captured hashes. Hydra works on live logins.
src: rc 4.3

## Dictionary attack | attack | P4.3 S2.4
is: Tries words from a list of likely passwords.
seen: A tool finds Summer2026 in the first minute.
near: Brute force; Rule-based cracking; Password spraying
myth: It tries every combination.
truth: That is brute force. This one uses a list.
up: MITRE ATT&CK: Credential Access
src: rc 4.3

## Rule-based cracking | attack | P4.3
is: Changes each word in a list, such as adding numbers.
seen: The guess dragon becomes Dragon1! and matches.
near: Dictionary attack
myth: It only uses the plain list.
truth: The changes copy what people do to meet password rules.
up: MITRE ATT&CK: Credential Access
src: rc 4.3

## NTLM hash | concept | P4.3 P5.2
is: The form in which Windows stores and uses passwords.
seen: A tester copies a value from memory and logs in without knowing the password.
near: Pass-the-hash
myth: It is useless until cracked.
truth: It can be used directly in a pass-the-hash attack.
src: rc 5.2

## Token manipulation | attack | P4.4
is: Borrows another user's access token on Windows.
seen: A low-level service starts acting as the system account.
near: Pass-the-ticket; JWT tampering
myth: It steals a password.
truth: It uses the identity of a process that is already logged in.
up: MITRE ATT&CK: Privilege Escalation
src: rc 5.1

## DLL hijacking | attack | P4.4
is: Makes a program load a planted library file.
seen: An app looks for a missing file in a folder anyone can write to.
near: Unquoted service path
myth: It changes the app itself.
truth: The app is unchanged. It loads the wrong file.
up: MITRE ATT&CK: Privilege Escalation
src: rc 5.1

## SUID binary | concept | P4.4
is: A Linux program that runs with its owner's rights.
seen: A normal user runs a small tool that opens files as root.
near: Sudo misconfiguration
myth: It is always a flaw.
truth: Some are needed. The danger is one that can be made to run other things.
up: MITRE ATT&CK: Privilege Escalation
src: rc 5.1

## Sudo misconfiguration | concept | P4.4
is: A rule that lets a user run too much as an administrator.
seen: A user may run a text editor as root and opens a shell from it.
near: SUID binary; Overly permissive IAM role
myth: One allowed command is harmless.
truth: Many programs can start others.
up: MITRE ATT&CK: Privilege Escalation
src: rc 5.1

## Cron job | concept | P4.4 P5.1
is: A Linux task that runs on a schedule.
seen: A script that anyone can edit runs as root every five minutes.
near: Scheduled task
myth: Only administrators can abuse it.
truth: A writable script is enough.
up: MITRE ATT&CK: Persistence
src: rc 5.1

## Scheduled task | concept | P4.4 P5.1 Y1.2
is: A Windows job that runs at set times or events.
seen: A new entry called Updater starts a script at each login.
near: Cron job; Registry run key
myth: A familiar name means it is safe.
truth: Attackers choose familiar names.
up: MITRE ATT&CK: Persistence
src: cysa 1.2; rc 5.1

## Pass-the-ticket | attack | P5.2 P4.3
is: Reuses a stolen Kerberos ticket to get in.
seen: A ticket copied from one PC opens a file share from another.
near: Pass-the-hash; Kerberoasting; Token manipulation
myth: It needs the password.
truth: The ticket is enough until it expires.
up: MITRE ATT&CK: Lateral Movement
src: rc 5.2

## PsExec | tool | P5.2 P4.10
is: Runs commands on other Windows machines.
seen: A tester opens a shell on a second server through file sharing.
near: WinRM
myth: It is malware.
truth: It is a real admin tool, which is why its use needs watching.
up: MITRE ATT&CK: Execution
src: rc 5.2

## SSH tunneling | process | P5.2
is: Sends other traffic through an encrypted SSH connection.
seen: A tester reaches an internal web page through one Linux host.
near: Proxychains; Pivoting
myth: It only carries commands.
truth: It can carry almost any connection.
up: MITRE ATT&CK: Command and Control
src: rc 5.2

## Proxychains | tool | P5.2
is: Sends a tool's traffic through one or more proxies.
seen: A scan of the inner network leaves from the compromised host.
near: SSH tunneling; Pivoting
myth: It hides the tester from everyone.
truth: It relays traffic. The scan is still visible inside.
up: MITRE ATT&CK: Command and Control
src: rc 5.2

## Registry run key | concept | P5.1 Y1.2
is: A Windows setting that starts programs at login.
seen: A strange entry points to a file in a temp folder.
near: Scheduled task; WMI subscription
myth: Deleting the file is enough.
truth: Remove the entry too, and find what created it.
up: MITRE ATT&CK: Persistence
src: cysa 1.2

## WMI subscription | concept | P5.1
is: A Windows event trigger that can start code quietly.
seen: Code returns after every reboot, yet no startup entry exists.
near: Registry run key; Scheduled task
myth: Startup lists show it.
truth: It lives in the management database, so it needs its own check.
up: MITRE ATT&CK: Persistence
src: rc 5.3

## Android Debug Bridge | tool | P4.9
is: Lets a computer control an Android device for testing.
seen: A tester copies an app's files from a phone over USB.
myth: It is safe to leave on.
truth: Left on, it gives whoever connects wide access.
src: rc 6.1

## Insecure data storage | concept | P4.9
is: Sensitive data kept unprotected on a device.
seen: An app saves its login token in a plain text file.
myth: The phone's lock screen is enough.
truth: Other apps, backups or a rooted phone may read it.
src: rc 6.1

## MQTT | protocol | P4.9
is: A light messaging protocol for small devices.
seen: Sensors send readings to a central broker, and anyone can subscribe.
near: Zigbee
myth: It is encrypted by default.
truth: TLS and logins must be switched on.
up: OSI model: Layer 7, Application
src: rc 6.3

## Zigbee | protocol | P4.9
is: A short-range radio protocol for smart home and sensor devices.
seen: Light bulbs pass messages to each other across a house.
near: MQTT
myth: It uses the Wi-Fi network.
truth: It has its own radio network and its own keys.

## UART and JTAG | concept | P4.9
is: Connections on a circuit board used to talk to a chip.
seen: A tester solders three wires and gets a root shell on a camera.
myth: They are gone once a product ships.
truth: Many are left on the board.

## Binwalk | tool | P4.9
is: Unpacks a firmware image to see what is inside.
seen: A tester finds a password file in a router's update.
near: Firmware
myth: It installs firmware.
truth: It only analyzes and extracts.

## Aircrack-ng | tool | P4.7
is: A set of tools for capturing and cracking Wi-Fi.
seen: A tester records a handshake and tests it against a word list.
near: Kismet; Wi-Fi handshake capture
myth: It breaks WPA3 easily.
truth: It relies on captured handshakes and weak passphrases.
src: rc 8.1

## Kismet | tool | P4.7 P2.4
is: Finds wireless networks by listening.
seen: A laptop in the lobby lists a hidden network without sending anything.
near: Aircrack-ng
myth: It joins each network.
truth: It only listens, so it is hard to notice.
src: rc 8.1

## GoPhish | tool | P4.8
is: Runs phishing simulations and tracks the results.
seen: A dashboard shows who opened, clicked and reported.
near: Social-Engineer Toolkit; Phishing simulation
myth: It is only for criminals.
truth: It is used for approved tests and training.
src: rc 8.1

## Social-Engineer Toolkit | tool | P4.8
is: Builds social engineering attacks for approved tests.
seen: A tester copies a login page in two minutes.
near: GoPhish
myth: It works without permission rules.
truth: It needs the same written approval as any other attack.
src: rc 8.1

## Public storage bucket | concept | P4.6 Y1.2 Y2.2
is: Cloud storage that anyone on the internet can open.
seen: A web address lists thousands of scanned IDs with no login.
near: Overly permissive IAM role
myth: A hard-to-guess name protects it.
truth: Names are guessed by tools all day.
src: rc 6.2; cysa 2.2; cysa 1.2
