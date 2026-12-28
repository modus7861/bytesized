## segregate-iot | policy | S3.1 S2.5
title: Cameras that cannot be patched
ask: The security cameras no longer get updates and cannot be replaced this year. Which step lowers the risk most?
topic: S3.1
* Move them to their own network and allow only the recorder :: This limits what an intruder could reach.
- Accept it and do nothing :: Acceptance needs an owner's decision, and cheap protection is available.
- Put them on the guest Wi-Fi :: Strangers use that network.
- Change their names :: A new name fixes nothing.
why: When a fix is not possible, separate the device. This is a compensating control.
refs: NIST SP 800-82; NIST SP 800-53 SC-7
src: secplus 3.1

## vendor-breach | policy | S5.3 S5.4
title: Your payroll provider calls
ask: Your payroll provider says it was breached. What should you do first?
topic: S5.3
* Start your own incident process and find out what data was involved :: Your duties may already have a deadline.
- Wait for their final report :: Legal deadlines may pass while you wait.
- Announce it publicly at once :: You do not yet know what is true.
- Cancel the contract today :: That does not protect the people affected.
why: You can hand over the work, but you stay responsible for the data. Establish the facts and check your notification duties.
refs: NIST SP 800-61
src: secplus 5.3

## crypto-choice | policy | S1.4 S3.3
title: The right crypto tool
ask: Which matches are right? Pick every correct one.
topic: S1.4
* Check that a download was not changed: compare hashes :: A hash shows any change.
* Prove who sent a contract: digital signature :: It proves origin and integrity.
- Store passwords: encrypt them with one key :: Use a slow, salted hash so that no key can reveal them all.
- Send a secret to Ana: encrypt it with your private key :: Anyone could open it with your public key. Use Ana's public key.
why: Encryption hides, hashing compares and signatures prove who.
refs: NIST SP 800-57; NIST SP 800-63B
src: secplus 1.4

## wifi-guest | policy | S4.1
title: Safer office Wi-Fi
ask: Which changes make office Wi-Fi safer? Pick every correct one.
topic: S4.1
* Use WPA3 or WPA2-Enterprise :: Strong encryption and individual sign-in.
- Hide the network name :: Anyone can still discover it.
* Turn off WPS :: Its PIN can be guessed.
* Put guests on a separate network :: Visitors cannot reach office systems.
why: Encryption, separate networks and removing weak shortcuts help. Hiding does not.
refs: NIST SP 800-153
src: secplus 4.1

## awareness-metric | policy | S5.6
title: Is the training working?
ask: Which result is the best sign that awareness training works?
topic: S5.6
* More staff report suspicious messages, and faster :: Reporting lets the team act.
- Everyone finished the video :: This shows attendance, not behavior.
- Nobody has reported anything this year :: People may be afraid or unaware.
- The course has more slides than last year :: Length is not learning.
why: Measure what people do, not what they attended.
refs: NIST SP 800-50
src: secplus 5.6

## automate-pick | policy | S4.7
title: What should a script do alone?
ask: Which tasks are good to automate without a person approving each one? Pick every correct one.
topic: S4.7
* Look up the reputation of an address in an alert :: Frequent, clear and harmless.
* Open a ticket for each critical finding :: Easy to undo.
- Wipe any server that raises an alert :: Destructive, and alerts can be wrong.
- Delete mailboxes that look inactive :: Hard to undo, and "looks" is not certain.
why: Automate what is frequent, clear and easy to reverse.
refs: NIST SP 800-61
src: secplus 4.7

## arch-serverless | policy | S3.1 S3.2
title: Who patches what?
ask: You rent virtual machines from a cloud provider (IaaS). Who patches the guest operating system?
topic: S3.1
* You do :: In IaaS, everything from the operating system up is yours.
- The provider does :: The provider looks after the hardware and the virtualization layer.
- Nobody, cloud machines patch themselves :: They only do that if you set it up.
- The internet service provider :: They only carry the traffic.
why: The higher the service level, the less you patch. IaaS is the lowest.
refs: NIST SP 800-145
src: secplus 3.1

## openssl-encrypt | command | S1.4 S3.3
title: Encrypt a file
ask: Encrypt plan.txt to plan.enc with AES-256 and a key made from a password.
topic: S1.4
parts: openssl enc ~ -aes-256-cbc ~ -pbkdf2 ~ -in plan.txt ~ -out plan.enc
order: rest
extra: -d :: It decrypts. ~ -md5 :: MD5 is a weak way to derive a key.
why: -pbkdf2 makes guessing the password slow. -d would decrypt instead.
refs: NIST SP 800-132
src: secplus 1.4

## ssh-allow | command | S4.5 S3.2
title: Admins only
ask: Allow SSH to this server only from the admin subnet 10.0.9.0/24.
topic: S4.5
parts: iptables ~ -A INPUT ~ -p tcp ~ --dport 22 ~ -s 10.0.9.0/24 ~ -j ACCEPT
or: iptables ~ -A INPUT ~ -s 10.0.9.0/24 ~ -p tcp ~ --dport 22 ~ -j ACCEPT
or: iptables ~ -A INPUT ~ -p tcp ~ -s 10.0.9.0/24 ~ --dport 22 ~ -j ACCEPT
extra: -j DROP :: It would block the traffic. ~ --dport 80 :: Port 80 is web traffic, not SSH.
why: The rule matches the source network and port 22, then accepts. It only limits access if a later rule drops everything else.
refs: NIST SP 800-41
src: secplus 4.5

## build-zero-trust | command | S1.2 S4.6
title: Build an access rule
ask: Build a zero trust rule for the payroll app.
topic: zero-trust
parts: ALLOW payroll staff ~ on managed devices ~ after MFA ~ to the payroll app only
order: any
extra: from the office network :: Location alone earns no trust. ~ to everything inside :: That gives far more than the task needs.
why: Check identity and device on each request, then grant only what is needed.
src: secplus 1.2

## build-actor | command | S2.1
title: Describe the attacker
ask: Research files were copied quietly for eleven months. Build the most likely profile.
topic: nation-state-actor
parts: A nation-state actor ~ with high resources ~ motivated by espionage
order: any
extra: An unskilled attacker :: Eleven quiet months need skill and patience. ~ motivated by quick profit :: There was no demand and no sale.
why: Patience, secrecy and research data point to espionage.
src: secplus 2.1

## build-query-fix | command | S2.3 S4.1
title: Fix the injection
ask: Build the safe way to look up a user.
topic: S2.3
parts: db.prepare( ~ "SELECT name FROM users WHERE id = ?" ~ ).run( ~ userId ~ )
extra: "SELECT name FROM users WHERE id = " + userId :: Joining input into the query is the flaw itself.
why: The question mark holds a place for data, so input can never become part of the command.
src: secplus 2.3

## build-patch-rule | command | S4.3
title: Set a patch deadline
ask: Build a rule for the most urgent findings.
topic: patch-management
parts: IF the flaw is being exploited ~ AND the system faces the internet ~ THEN fix within 48 hours ~ AND rescan to confirm
extra: THEN wait for the next yearly review :: It is already under attack. ~ AND close it without checking :: A fix that nobody verified may have failed.
why: Exposure and active use set the deadline. Rescanning proves the fix.
src: secplus 4.3

## build-guard-rail | command | S4.7
title: Give the robot limits
ask: Build a safe automation rule.
topic: guard-rails
parts: WHEN an endpoint alert is high ~ isolate the laptop ~ EXCEPT servers ~ AND ask an analyst to confirm
extra: AND delete the user's files :: It destroys work and evidence. ~ INCLUDING payment servers :: A false alarm would stop the business.
why: Act fast on what is reversible. Exclude what is critical and keep a person involved.
src: secplus 4.7

## build-contract | command | S5.3 S5.4
title: Protect yourself in the contract
ask: Build a clause for a supplier that stores customer data.
topic: right-to-audit
parts: The supplier must ~ report a breach within 24 hours ~ and allow a yearly audit
extra: when convenient :: Without a deadline you may hear about it last. ~ may :: May makes it optional.
why: A useful clause is binding, has a deadline and lets you check.
src: secplus 5.3

## build-privacy | command | S5.4 S3.3
title: Collect only what you need
ask: Build a fair privacy notice.
topic: privacy
parts: We collect your email ~ to send your receipt ~ and delete it after 12 months
extra: for any purpose :: People must know the purpose. ~ and keep it forever :: Keeping data longer than needed adds risk.
why: Say what, why and how long.
src: secplus 5.4

## build-audit-finding | command | S5.5 S5.1
title: Write a clear finding
ask: Build a finding that someone can act on.
topic: S5.5
parts: 12 of 80 laptops ~ have no disk encryption ~ which breaks standard 4.2 ~ so enable it by June 30
extra: Security is bad :: It gives no evidence and no action.
why: State the evidence, the gap, the rule it breaks and the fix.
src: secplus 5.5

## ale-math | fill | S5.2
title: What does it cost a year?
ask: One outage costs $8,000. It is expected 3 times a year. Work out the ALE.
topic: S5.2
text: ALE = $___
accept: 24000; 24,000; $24,000
hint: A number
why: ALE is the loss from one event times the yearly rate: 8,000 x 3 = 24,000.
refs: NIST SP 800-30
src: secplus 5.2

## dmarc-policy | fill | S4.5 S2.2
title: Refuse forged mail
ask: Complete the DMARC record so receivers refuse mail that fails the checks.
topic: S4.5
text: v=DMARC1; p=___; rua=mailto:dmarc@example.com
accept: reject
hint: One word
why: The value none only monitors, quarantine sends to spam and reject refuses the message.
refs: RFC 7489
src: secplus 4.5

## uptime-math | fill | S3.4 S5.3
title: What does 99.9% allow?
ask: An SLA promises 99.9% uptime over a 30-day month. About how many minutes of downtime is that?
topic: S3.4
text: About ___ minutes
accept: 43; 43.2; 43.20
hint: A number
why: 30 days is 43,200 minutes, and 0.1% of that is 43.2.
refs: NIST SP 800-34
src: secplus 3.4

## spray-pattern | log | S2.4 S4.9
title: One try each
ask: Mark every line that belongs to a password spraying attempt.
topic: S2.4
* 09:14:02 auth FAIL user=a.cruz src=198.51.100.7 :: First try from this address.
* 09:14:04 auth FAIL user=b.lim src=198.51.100.7 :: Same address, second account.
- 09:14:05 auth OK user=j.reyes src=10.0.4.18 :: A normal success from an internal address.
* 09:14:06 auth FAIL user=c.tan src=198.51.100.7 :: Same address, third account.
- 09:15:40 auth FAIL user=j.reyes src=10.0.4.18 :: One internal user mistyped once.
* 09:14:08 auth FAIL user=d.ong src=198.51.100.7 :: Same address, fourth account.
why: One outside address tries a different account every two seconds, once each. The single failure from 10.0.4.18 is an ordinary typo on an office address.
refs: MITRE ATT&CK T1110.003
src: secplus 2.4

## travel-gap | log | S2.4 S4.6
title: Two places at once
ask: Mark the two sign-ins that cannot both be the same person.
topic: S2.4
- 08:02 OK m.santos Manila PH managed laptop :: One sign-in, known device.
* 08:55 OK r.dela Manila PH managed laptop :: The first of the pair.
* 09:16 OK r.dela Paris FR unknown device :: Twenty-one minutes later on another continent, on an unknown device.
- 09:20 OK k.uy Cebu PH managed laptop :: A different person on a known device.
why: Twenty-one minutes is not enough to go from Manila to Paris, and the second device is unknown. Check for a VPN, then secure the account.
refs: MITRE ATT&CK T1078
src: secplus 2.4

## log-clear | log | S4.9 S4.4
title: Missing history
ask: Mark the lines that show someone hiding their tracks.
topic: S4.9
- 02:10 sshd: Accepted password for svc-backup from 10.0.9.4 :: It starts the story, but signing in is normal for this account.
* 02:12 svc-backup: sudo rm /var/log/auth.log :: It deletes the login records.
* 02:12 svc-backup: history -c :: It erases the command history.
- 02:15 cron: nightly job started :: A planned nightly job.
why: Deleting the sign-in log and clearing the shell history hide what happened. We only know because a copy was sent elsewhere.
refs: MITRE ATT&CK T1070
src: secplus 4.9

## path-traversal | log | S2.4
title: Climbing out of the folder
ask: Mark the requests that try to read files outside the website.
topic: S2.4
- GET /images/logo.png 200 :: A normal image.
* GET /download?file=../../../../etc/passwd 200 :: The dots climb out of the folder, and 200 means it worked.
* GET /download?file=..%2f..%2f..%2fetc%2fshadow 403 :: The same trick, encoded. It was blocked but was still an attempt.
- GET /download?file=menu.pdf 200 :: A normal download.
why: Each ../ goes up one folder. The second try hides the slashes with encoding. The first one succeeded, so treat the file as exposed.
refs: OWASP Path Traversal
src: secplus 2.4

## change-gap | log | S1.3 S5.5
title: Changes without a ticket
ask: Mark the changes that skipped the change process.
topic: S1.3
- June 3 fw-01 rule added CHG-2201 approved :: Ticket and approval are both there.
* June 5 fw-01 rule any-any added no ticket :: No ticket, and it opens everything.
- June 9 db-02 patched CHG-2214 approved :: Ticket and approval are both there.
* June 11 vpn-01 split tunnel enabled CHG-2219 rejected :: It was rejected and done anyway.
why: One change has no request at all. The other was refused and made anyway. Both need review, and the any-any rule needs removing now.
refs: NIST SP 800-53 CM-3
src: secplus 1.3

## lure-inbox | log | S2.2 S5.6 S4.5
title: Four new messages
ask: Mark the messages that show signs of phishing.
topic: phishing
- From: it@corp.example, "Patch tonight at 10 pm, no action needed" :: It comes from the real domain and asks for nothing.
* From: it@corp-example.help, "Your mailbox closes in 1 hour, sign in" :: A lookalike domain and pressure to act fast.
- From: maria@corp.example, "Slides from today's meeting" :: A known sender and an expected file.
* From: delivery@parcel.example, "Pay the fee" with invoice.pdf.exe :: The double extension hides a program.
why: Look at the sender's domain, the pressure, the request and the attachment.
src: secplus 2.2

## cloud-settings | log | S3.1 S4.1
title: Whose job was it?
ask: Mark the findings that the cloud customer must fix.
topic: shared-responsibility-model
* Storage folder open to everyone :: Sharing settings belong to the customer.
- Cooling failure in the provider's building :: The provider runs the building.
* Admin account without MFA :: The customer always owns identities.
- Hypervisor patched by the provider :: The provider looks after the layer below the virtual machines.
why: The provider secures the cloud. The customer secures what they put in it and who can reach it.
src: secplus 3.1

## data-handling | log | S3.3 S4.2 S5.4
title: Data on the move
ask: The policy says confidential data must be encrypted and must not leave company systems. Mark the violations.
topic: data-classification
- Public price list posted on the website :: Public data is meant to be shared.
* Confidential client list emailed to a personal address :: It left company systems.
- Confidential backup stored encrypted in the vault :: This is how it should be stored.
* Confidential payroll file copied to an unencrypted USB drive :: Anyone who finds the drive can read it.
why: The label decides the handling. Check the label first, then the action.
src: secplus 3.3

## control-sort | log | S1.1
title: Which ones only notice?
ask: Mark the controls that are detective.
topic: detective-control
- Door lock on the server room :: It stops entry, so it is preventive.
* Alert when a system file changes :: It notices a change and does not stop it.
- Sign: area under surveillance :: It discourages, so it is deterrent.
* Weekly review of access logs :: It finds problems after they happen.
why: Detective controls tell you. Preventive controls stop it. Deterrent controls discourage it.
src: secplus 1.1

## cert-list | log | S1.4 S4.1
title: Certificates to worry about
ask: This is the company's certificate list. Mark the entries that need action now.
topic: certificate-authority
- shop.example, public CA, valid, 200 days left :: Nothing to do yet.
* vpn.example, valid dates, on the revocation list :: It was cancelled early and must be replaced.
- lab.example, self-signed, isolated test network :: Acceptable for a test that no customer uses.
* pay.example, SHA-1 signature :: SHA-1 has practical collisions, so it is no longer trusted.
why: Check four things: who signed it, when it ends, whether it was revoked and which algorithms it uses.
src: secplus 1.4

## motive-clues | log | S2.1
title: Follow the money
ask: These notes come from four different break-ins. Mark the ones that point to organized crime.
topic: organized-crime
* Files encrypted, payment demanded in cryptocurrency :: The motive is money.
- Home page replaced with a political slogan :: A public cause points to a hacktivist.
* Stolen card numbers offered for sale :: Selling data is a business.
- Research copied quietly for 11 months, no demand :: Patience and secrecy point to a nation-state.
why: Motive shows in what the attacker does after getting in.
src: secplus 2.1

## exposed-list | log | S2.5 S4.1 S4.2 S4.3
title: Harden this server
ask: This server only hosts a website. Mark what should be removed or changed.
topic: hardening
- Port 443 open, web service patched :: This is its purpose, and it is up to date.
* Port 23 open, Telnet :: Telnet is readable by anyone on the path and is not needed.
* Account admin, password never changed :: Default credentials are the first thing attackers try.
- File integrity monitoring running :: This helps you notice changes.
why: Hardening removes what is not needed, changes defaults and keeps the rest patched.
src: secplus 2.5

## automation-run | log | S4.7
title: The eager robot
ask: Mark the automatic actions that should have waited for a person.
topic: automation
- Looked up the reputation of an address :: Harmless and easy to repeat.
* Blocked the payment provider's address at noon :: High impact. It stops the business.
- Opened a ticket and assigned it :: Clear, frequent and reversible.
* Deleted 40 accounts flagged as unused :: Hard to undo, and the flag may be wrong.
why: Automate what is frequent and reversible. Keep a person on what is destructive or stops the business.
src: secplus 4.7

## vendor-answers | log | S5.3 S5.5
title: The supplier's answers
ask: Mark the answers that need follow-up before you sign.
topic: vendor-assessment
- Independent audit report from this year attached :: This is evidence, not only a claim.
* "We have never had an incident" with no evidence :: It cannot be verified.
* Client may not audit our systems :: Without a right to audit you must take their word.
- Breaches are reported to clients within 24 hours :: A clear and useful commitment.
why: Ask for evidence, and put notice periods and audit rights in the contract.
src: secplus 5.3

## privacy-desk | log | S5.4
title: Privacy requests
ask: Mark what breaks the privacy rights of customers.
topic: data-subject
- Customer asked for a copy of their data, sent in 10 days :: A person may see their own data.
* Emails collected for receipts, then sold to an advertiser :: Data was used for a purpose nobody agreed to.
- Old records deleted when the retention period ended :: Keeping less lowers the risk.
* Deletion request ignored because "it is encrypted" :: Encryption does not cancel a person's rights.
why: Privacy is about purpose, consent and control, not only about keeping outsiders away.
src: secplus 5.4

## code-scan | log | S4.3 S4.1 S2.3
title: What the code scan found
ask: Mark the lines with a real weakness.
topic: S4.3
* query = "SELECT * FROM users WHERE id=" + user_id :: User input is joined into the query, so it can be injected.
- query = db.prepare("SELECT * FROM users WHERE id=?") :: A parameterized query keeps input as data.
* api_key = "AK-19f2-live" :: A secret in code reaches everyone who can read the code.
- log.info("login ok") :: Nothing sensitive is written.
why: Static analysis reads code and points to the exact line.
src: secplus 4.3

## air-survey | log | S4.1 S2.2
title: Networks in the lobby
ask: The company runs CORP on access point aa:01 with WPA3. Mark what looks like an attack.
topic: evil-twin
- CORP, aa:01, WPA3, strong signal :: This is the real one.
* CORP, ff:9c, open, very strong signal :: The same name on unknown equipment, with no security.
- CAFE-GUEST, bb:20, open, weak signal :: A neighbor's guest network.
* 300 disconnect messages in 10 seconds, sender aa:01 :: A flood pushes users off so they join the fake.
why: An evil twin copies the name. Forced disconnects push people toward it.
src: secplus 4.1

## governance-gaps | log | S5.1 S4.2
title: Who decides?
ask: Mark the statements that mix up the roles.
topic: data-owner
- The HR director approves who may see staff files :: The owner decides.
* The backup operator decides how sensitive the files are :: Classifying is the owner's job. The custodian runs the systems.
- The board sets how much risk is acceptable :: Leadership sets risk appetite.
* The payroll provider decides why the data is collected :: A processor follows the controller's instructions.
why: Owners and controllers decide. Custodians and processors carry it out.
src: secplus 5.1

## tls-order | sequence | S1.4 S3.3
title: Opening a secure connection
ask: Put the main steps of a TLS connection in order.
topic: S1.4
1. The browser says hello and lists what it supports
2. The server sends its certificate
3. The browser checks the certificate
4. Both sides agree on a session key
5. Encrypted data starts to flow
why: Trust comes first, then a shared key, then the data.
refs: RFC 8446
src: secplus 1.4

## phish-response | sequence | S4.8
title: A user clicked the link
ask: A user entered their password on a fake page. Stop the attacker's access first, then the spread, then investigate. Put the steps in order.
topic: S4.8
1. Confirm the report and find the affected account
2. End its sessions and reset the password
3. Remove the message from every mailbox
4. Check what the account did since the click
5. Add a detection and share what was learned
why: Stop the attacker's access first, then limit the spread, then find out what happened.
refs: NIST SP 800-61
src: secplus 4.8

## patch-cycle | sequence | S4.3 S1.3 S2.5
title: Patching without surprises
ask: Put a patch rollout in order.
topic: S4.3
1. Learn that a patch is available
2. Rank it by risk
3. Test it on a few machines
4. Roll it out to the rest
5. Scan to confirm it worked
why: Testing comes before the wide rollout, and proof comes last.
refs: NIST SP 800-40
src: secplus 4.3

## actor-campaign | sequence | S2.1 S2.4 S2.3
title: A ransomware business
ask: Put a criminal campaign in order.
topic: organized-crime
1. Buy access to a company from another criminal
2. Look around and gain higher rights
3. Copy valuable files
4. Encrypt the systems
5. Demand payment twice: to unlock and to stay silent
why: Copying before encrypting is what makes double extortion possible.
src: secplus 2.1

## update-poison | sequence | S2.3 S2.2 S5.3
title: How an update turns bad
ask: Put the supply chain attack in order.
topic: malicious-update
1. The attacker breaks into the software maker
2. Harmful code is added to the next release
3. The release is signed as usual
4. Customers install the trusted update
5. The hidden code calls the attacker
why: The signature is real, which is why customers cannot see the problem.
src: secplus 2.3

## mail-check | sequence | S4.5 S2.2
title: Checking a message
ask: Put the checks on an incoming email in order.
topic: dmarc
1. The gateway receives the message
2. SPF checks the sending server
3. DKIM checks the signature
4. DMARC applies the domain's policy
5. The message is delivered, quarantined or rejected
why: DMARC needs the results of SPF and DKIM before it can decide.
src: secplus 4.5

## build-control-note | command | S1.1
title: A stand-in control
ask: An old machine cannot run the required antivirus. Build the note for the auditor.
topic: compensating-control
parts: Primary control: antivirus ~ is not feasible on this machine ~ Compensating control: isolate it and monitor its traffic ~ Review: every quarter
extra: Compensating control: none, it is old :: Age does not lower the risk. ~ is too much paperwork :: Effort alone is not a reason that an auditor accepts.
why: A compensating control must address the same risk while the primary one is not feasible.
src: secplus 1.1

## control-types-order | sequence | S1.1
title: One break-in, five controls
ask: Put the controls in the order in which they act on a break-in.
topic: S1.1
1. A policy tells staff to lock the store room
2. A warning sign makes most thieves turn back
3. A lock holds up the one who stays
4. An alarm reports the broken door
5. The stolen files are restored from a backup
why: Directive and deterrent controls act first, then preventive, detective and corrective ones.
src: secplus 1.1

## trust-check | log | S1.2
title: Zero trust in practice
ask: Mark the settings that still rely on implicit trust.
topic: zero-trust
* Any device in the office network opens the finance app without a login :: Location alone decides, which is implicit trust.
- Each request is checked against identity and device state :: This is how adaptive identity works.
* A user who signed in on Monday is not checked again all month :: Trust should be verified again and again.
- The gateway ends a session when its approval is withdrawn :: The enforcement point is doing its job.
why: Zero trust removes trust that comes from place or habit.
src: secplus 1.2

## build-change-plan | command | S1.3
title: Before you touch the server
ask: Build a change request that an approver can accept.
topic: change-management
parts: Owner and impact analysis ~ Test results ~ Maintenance window: Sunday 02:00 ~ Backout plan: restore the snapshot
order: any
extra: Backout plan: hope for the best :: If the change fails, there is no way back. ~ Maintenance window: Monday 10:00 :: That is the busiest hour of the week.
why: Approvers look for an owner, a tested change, a quiet time and a way back.
src: secplus 1.3

## build-surface-note | command | S2.2
title: Close an attack route
ask: Build an action that shrinks a message-based attack surface.
topic: phishing
parts: Mark mail from outside ~ scan links and attachments ~ block known bad senders ~ teach staff to report the rest
order: any
extra: turn off all email :: The business needs it. Reduce the risk instead. ~ trust any message with a logo :: A logo is easy to copy.
why: Filters catch most lures, and people who report catch the rest.
src: secplus 2.2

## build-attack-sign | command | S2.4
title: Read the pattern
ask: Build the finding from the sign-in records.
topic: password-spraying
parts: Many accounts ~ each with one failed login ~ from one source ~ point to password spraying
order: any
extra: point to a power failure :: A power failure would leave no login attempts at all. ~ each with 500 failed logins :: That would be brute force against each account.
why: Few tries on many accounts is how spraying stays under the lockout limit.
src: secplus 2.4

## build-harden | command | S2.5
title: Harden a new server
ask: A new web server arrives with factory settings. Build the list of steps that harden it.
topic: hardening
parts: Remove unnecessary software ~ change default passwords ~ disable unused ports ~ install endpoint protection
order: any
extra: give every user admin rights :: Least privilege means the opposite. ~ keep the sample accounts :: Sample accounts are an easy way in.
why: Each step removes something that an attacker could use.
src: secplus 2.5

## build-arch-choice | command | S3.1
title: Protect a control system
ask: Build the design note for machines that cannot be patched.
topic: industrial-control-system
parts: Place the machines on an isolated network ~ limit who can connect ~ watch the traffic ~ plan for no patches
order: any
extra: connect them to the guest Wi-Fi :: Visitors would share a network with the machines. ~ scan them hard every hour :: Old controllers can stop when they are scanned.
why: When patches are not available, the architecture has to carry the protection.
src: secplus 3.1

## cloud-build-order | sequence | S3.1
title: From code to running servers
ask: Put the steps of infrastructure as code in order.
topic: infrastructure-as-code
1. Describe the servers in a definition file
2. Review the file and store it with its version
3. Let the tool build a test copy
4. Check the test copy
5. Roll the same file out to production
why: The same reviewed file builds every copy, so test and production match.
src: secplus 3.1

## device-place | log | S3.2
title: Fail open or fail closed?
ask: Mark the devices that should fail closed.
topic: S3.2
* The firewall in front of the payment system :: If it fails, stopping traffic is safer than letting it all in.
- The door lock on a fire exit :: People must be able to leave, so it opens.
* The gateway to a store of secret files :: No access is better than open access here.
- The sensor that only copies traffic for study :: It sits outside the path, so its failure stops nothing.
why: Failing closed protects data. Failing open protects people and uptime.
src: secplus 3.2

## resilience-review | log | S3.4
title: Would we survive this?
ask: Mark the weak points in the recovery plan.
topic: S3.4
- Copies are encrypted and kept at a second site :: A fire at one site cannot reach them.
* Both data centers stand on the same river :: One flood could close the two of them.
* The backup has never been restored as a test :: Nobody knows whether it works.
- A generator is tested every month :: Power is planned for and proven.
why: Distance and testing turn a plan into real resilience.
src: secplus 3.4

## build-recovery-plan | command | S3.4
title: Match the copies to the loss
ask: The business can lose at most one hour of orders. Build the backup rule.
topic: rpo
parts: Copy the orders every hour ~ encrypt each copy ~ keep one away from the site ~ test a restore each quarter
order: any
extra: copy the orders every night :: Up to a day of orders would be lost. ~ keep all copies in the same rack :: One fire would take everything.
why: The recovery point objective sets how often you copy.
src: secplus 3.4

## build-asset-exit | command | S4.2
title: Retire a server
ask: Build the disposal record for a server that held customer data.
topic: data-sanitization
parts: Update the inventory ~ sanitize or destroy the drives ~ get a certificate of destruction ~ keep data as long as the law requires
order: any
extra: sell it with the drives inside :: The next owner would get the customer data. ~ remove the sticker only :: The sticker is not the data.
why: The record shows where the asset went and proves that its data is gone.
src: secplus 4.2

## build-alert-rule | command | S4.4
title: An alert worth waking up for
ask: Build a monitoring rule for a file server.
topic: alert-tuning
parts: Collect the server's logs ~ compare with the normal level ~ alert when it is far above ~ quarantine if confirmed
extra: alert on every file opened :: Thousands of alerts hide the one that matters. ~ delete logs each night :: You would have nothing to look back at.
why: Good rules start from what is normal and act only on a clear difference.
src: secplus 4.4

## incident-errors | log | S4.8
title: Handling the evidence
ask: Mark the steps that would weaken the evidence.
topic: chain-of-custody
- Memory is captured before the disk :: The most volatile evidence comes first.
* A drive is left on a desk overnight :: Nobody can prove that it was not changed.
- Each person who takes the drive signs a form :: This is the chain of custody.
* The team works on the original disk :: Work on a copy, so the original stays the same.
why: Evidence is useful only if you can show that it did not change.
src: secplus 4.8

## build-response-step | command | S4.8
title: After the alarm
ask: An alarm on a payment server turns out to be real. Build the response in the right order.
topic: containment
parts: Detect and analyze ~ contain the damage ~ remove the cause ~ restore and review
extra: restore before removing the cause :: The attacker would come back with the system. ~ announce the culprit online :: Nobody has confirmed the facts yet.
why: Each phase prepares the next. Recovery comes only after the cause is gone.
src: secplus 4.8

## build-source-pick | command | S4.9
title: Pick your data sources
ask: Someone moved files out through a web app. Build the search plan.
topic: S4.9
parts: Check the firewall log for the destination ~ check the application log for the user ~ check the endpoint log for the process ~ line them up by time
extra: check only this morning's backup log :: It shows what was saved, not what left. ~ ask each user to guess :: Records are more reliable than memory.
why: Each source answers a different question. Time ties the answers together.
src: secplus 4.9

## risk-figures | log | S5.2
title: Read the risk report
ask: Mark the lines of this risk report that use quantitative analysis.
topic: quantitative-risk-assessment
* Expected loss per year: 12,000 :: Money per year is a quantitative figure.
- Likelihood: high :: A label is qualitative.
* The event happens 0.5 times a year :: A rate is a number that you can multiply.
- Reputation damage: medium :: This is a judgment on a scale.
why: Quantitative analysis uses numbers that you can calculate with.
src: secplus 5.2

## build-risk-treatment | command | S5.2
title: Treat the risk
ask: Build the register line for a risk that insurance will cover.
topic: risk-transfer
parts: Risk: flood in the server room ~ Owner: facilities manager ~ Strategy: transfer through insurance ~ Review: every year
order: any
extra: Owner: nobody :: A risk without an owner is not managed. ~ Strategy: ignore :: Ignoring is not one of the strategies.
why: A register line names the risk, its owner, the strategy and the next review.
src: secplus 5.2

## build-awareness-plan | command | S5.6
title: Plan a phishing campaign
ask: Build a practice phishing campaign that changes habits, from the first message to the next round.
topic: phishing-simulation
parts: Send a realistic practice message ~ show a short lesson after a click ~ thank those who report it ~ repeat and compare results
extra: publish the names of those who clicked :: Shame stops people from reporting. ~ run it once and stop :: Habits need repetition.
why: Practice, quick feedback and repetition change habits.
src: secplus 5.6
