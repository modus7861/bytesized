## Changing things safely | S1.3
model: Most outages come from changes. A good process asks what could break, who agrees and how to go back.
flow: Request the change > Analyze the impact > Get approval > Test > Make the change in its window > Verify and document
trap: An approved change still needs a way back. Test the way back too.
example: A firewall update blocks payroll. The team restores the saved configuration within minutes.

## Cryptography in practice | S1.4
model: Match the tool to the need. Secrecy needs encryption, sameness needs a hash, and proof of origin needs a signature.
flow: Hash the message > Sign the hash with your private key > Send the message and signature > The receiver opens the signature with your public key > The receiver compares the hashes
trap: Encrypt with the recipient's public key. Sign with your own private key.
example: TLS uses slow asymmetric keys to agree on a fast symmetric key, then uses that for the traffic.

## Who attacks and why | S2.1
model: Motive predicts behavior. Money moves fast, espionage stays quiet, causes want attention, and insiders already have access.
flow: Organized crime: money + Nation-state: espionage or disruption + Hacktivist: a cause + Insider: grievance, gain or accident + Shadow IT: convenience
trap: Shadow IT is not an attacker, but it opens doors that nobody is watching.
example: Design files leave slowly for months and no ransom note appears. That points to espionage.

## How attackers get in | S2.2
model: An attacker needs one open door: a message, a file, a supplier, a port or a person.
flow: Research the target > Prepare a lure > Deliver it > The victim acts > The attacker gains a foothold
trap: Name the channel. Email is phishing, voice is vishing, text is smishing, and a site the victims already visit is a watering hole.
example: A supplier's real mailbox sends new bank details. Nothing looks fake, so only a phone call catches it.

## Kinds of weakness | S2.3
model: Ask where the flaw lives: in the code, the web page, the hardware, the cloud setting or the age of the product.
flow: Application: overflow, race condition + Web: SQL injection, cross-site scripting + Hardware: firmware, end of life + Cloud: open storage, broad roles + Supply chain: flawed components
trap: SQL injection runs on the database side. Cross-site scripting runs in a visitor's browser.
example: A quote mark in a search box returns a database error. That is a clue to injection.

## Signs of an attack | S2.4
model: Attacks leave patterns. The shape of the pattern, such as many accounts or many tries, names the attack.
flow: One account, many tries: brute force + Many accounts, one try: spraying + Correct on the first try, many accounts: stuffing + Two far places, short gap: impossible travel + Files renamed with a note: ransomware
trap: Count accounts and tries separately before you name a password attack.
example: Three hundred users each fail once in ten minutes. That is spraying, and lockout will not stop it.

## Shrinking the target | S2.5
model: Every service, right and open path you remove is one fewer thing to defend.
flow: Remove what is not needed > Change the defaults > Patch what stays > Limit rights > Separate sensitive systems > Monitor
trap: Segmentation and least privilege help even when no patch exists yet.
example: A flaw has no fix, so the server is limited to two known clients until one arrives.

## Choosing an architecture | S3.1
model: Each model moves work and risk somewhere. Ask who patches it, who can reach it and what fails with it.
flow: On-premises: full control, all the work + Cloud: shared duties + Containers: fast, shared kernel + IoT: many, rarely patched + ICS: safety and uptime first
trap: Containers share the host kernel. Virtual machines each have their own.
example: A factory controller cannot be patched this year, so it is isolated and watched.

## Securing computers and wireless | S4.1
model: Start from a known good state and notice when anything drifts from it.
flow: Establish a baseline > Deploy it > Maintain it > Detect drift > Correct it
trap: WPA3 improves the handshake, but a guest network still needs to be separate.
example: A weekly check finds remote desktop switched on where the baseline says off.

## Handling vulnerabilities | S4.3
model: Finding flaws is the easy part. The skill is choosing which to fix first and proving that they are gone.
flow: Discover assets > Scan > Validate the findings > Prioritize by risk > Fix or mitigate > Scan again
trap: CVSS is severity. Add exposure, active use and business value before ranking.
example: A 7.5 on an internet-facing server that is being exploited goes before a 9.8 on an isolated lab box.

## Watching systems | S4.4
model: Good monitoring shows a few alerts that matter instead of thousands that do not.
flow: Collect > Normalize and correlate > Alert > Investigate > Tune the rule
trap: Tuning narrows a rule. Switching it off makes a blind spot.
example: A nightly backup triggers a data-loss alarm. The rule excludes that one job, not all large transfers.

## Strengthening defenses | S4.5
model: Each tool sees a different slice. Firewalls see connections, an IPS sees attack patterns, and EDR sees what happens on the device.
flow: Firewall: allow or block + IDS: alert only + IPS: alert and block + EDR: watch the device + DMARC: check mail claiming your domain + DLP: stop sensitive data leaving
trap: Rule order matters. In most firewalls the first match wins, so specific rules go above general ones.
example: A block for one address sits below an allow-all rule, so it never takes effect.

## Managing identity | S4.6
model: Prove who, decide what, and limit how long. Powerful accounts get the tightest version of all three.
flow: The user opens an app > The app sends them to the identity provider > The user proves who they are > The provider returns a signed statement > The app grants access by role
trap: Single sign-on is one sign-in for many apps. Federation extends that trust to another organization.
example: An engineer borrows admin rights for 30 minutes through a vault, and the session is recorded.

## Letting software do the work | S4.7 Y1.5
model: Automate what is frequent, clear and easy to reverse. Keep people on what is rare, unclear or destructive.
flow: Pick a repeated task > Write the steps down > Automate with limits > Watch the results > Widen it slowly
trap: Automation is one task. Orchestration links many tasks across tools.
example: A script disables the accounts of leavers each night, but asks a person before touching an executive's.

## Handling an incident | S4.8 Y3.2
model: Stop the spread, remove the cause, restore service, then learn. Skipping ahead lets the attacker back in.
flow: Preparation > Detection > Analysis > Containment > Eradication > Recovery > Lessons learned
trap: Isolate a machine from the network, but leave it on. Memory holds evidence.
example: A server is restored before the stolen password is changed. The attacker returns the same night.

## Evidence for an investigation | S4.9
model: Each source answers one question. Firewall: which addresses? Device: which program? Application: which user? Packets: what content?
flow: Set the time window > Sync the clocks > Pull logs from each source > Line up the events > Test the story against the evidence
trap: NetFlow shows who talked and how much. Only a packet capture shows content.
example: The firewall shows a connection at 09:14. The laptop's own log shows which process made it.

## Risk in numbers | S5.2
model: Numbers let you compare a risk with the cost of fixing it.
flow: Find the asset value > Multiply by the exposure factor to get SLE > Estimate the yearly rate, ARO > Multiply SLE by ARO to get ALE > Compare ALE with the cost of the control
trap: SLE is one event. ALE is one year.
example: A $50,000 asset loses 40% in a flood, so SLE is $20,000. One flood in ten years makes ALE $2,000.

## Trusting suppliers | S5.3
model: Your supplier's weakness becomes yours. Check before signing, write it into the contract and keep checking.
flow: Assess the supplier > Agree the contract terms > Connect with limited access > Monitor during the contract > End access and recover data
trap: An SLA sets service targets. An NDA protects secrets. Neither lets you inspect, which needs a right to audit.
example: A payroll provider is breached. The contract requires notice in 24 hours, so you hear about it the same day.

## Meeting obligations | S5.4
model: Compliance is showing that you did what a law, contract or standard requires.
flow: Find which rules apply > Map them to controls > Collect evidence > Report or attest > Correct the gaps
trap: Failing can mean fines, lost contracts and lost trust, not only a bad report.
example: A regulator allows 72 hours to report a breach. The clock starts when you become aware of it.
