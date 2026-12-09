import { Link } from 'react-router-dom';
import { NEEDS_CATEGORIES, VICE_EXPRESSIONS } from '../../data/canineNeedsVocabulary';

export default function SectionReadingDog() {
  return (
    <section className="guide-section" id="reading-dog">
      <div className="guide-section-inner">
      <p className="section-num">07 — Reading behaviour</p>
      <h2>📖 Accept the stress of learning.</h2>

      <p>Training asks the dog to change habits — and that costs mental energy. A dog under load may look worse before it looks better: more panting, more forgetting, more pushy or appeasing gestures. That is not failure. It is often the visible edge of learning.</p>

      <p>Your job is to read where the dog's psychology actually is — not where you wish it were. Attention span, prior trauma, age, <a href="#breed-temperament">breed temperament</a>, and how much structure they have had all change what they can absorb in a given moment. Push through when they are still capable. Reset or shorten the session when they are saturated. Confusing overload with defiance is one of the most common owner mistakes — see <a href="#symptom-glossary">Symptom glossary</a> (forgetting commands, panting, mouthing).</p>

      <h3 id="dog-tantra-reading">🧠 Somatic reading — feel before you analyse</h3>

      <p>
        Reading your dog is not only visual textbook analysis. When your{' '}
        <a href="#dog-tantra">somatic regulation</a> baseline is steady, your peripheral awareness catches tension
        shifts before a bark or lunge lands — autonomic co-regulation in real time rather than throat-level nagging.
        See <a href="#dog-tantra">Somatic regulation</a> for the lower-core and soft-gaze frame; track your
        dog&apos;s <a href="#dog-ready-stance">ready stance</a> loading and use the{' '}
        <a href="#three-second-pause">three-second pause</a> when arousal rises.
      </p>

      <div className="callout">
        <strong>📅 Age changes the picture</strong>
        <p>Puppies forget quickly and recover quickly — their nervous systems are elastic, but their capacity is short. Adolescents test hard and show rank-related behaviours (mounting, barging, selective deafness) that can look personal but are often developmental — see <a href="#symptom-glossary">Symptom glossary</a>. Adults can learn fast with clarity, but may carry entrenched habits or trauma that slow trust. Read the individual, not the calendar — but never ignore the calendar entirely.</p>
      </div>

      <h3 id="breed-temperament">🐾 Breed temperament: universal principles, flexible application</h3>

      <p>The structure in this guide is universal — every dog needs clarity, consistency, and a calm handler. At the extremes of breed temperament, <em>how</em> you apply a correction or reward may shift slightly. The standard does not disappear; the delivery adjusts. For breed intelligence comparisons and mix estimates, see the <Link to="/intelligence">Breed Analysis reference</Link>.</p>

      <div className="two-col">
        <div className="col-card">
          <h4>🤗 Clingy, people-focused breeds</h4>
          <p>Staffy-types and similar breeds often bond intensely. They can be highly responsive to affection as a reward — but also susceptible to emotional damage from harsh rejection, cold withdrawal, or corrections delivered with frustration. The <a href="#butt-push">butt push</a> and <a href="#collar-snatch">collar grab</a> still apply; the energy must stay calm and matter-of-fact, never personal. Rebuild quickly after a reset — structure without warmth can read as abandonment to these dogs. See also <a href="#common-pitfalls">common pitfalls</a>.</p>
        </div>
        <div className="col-card">
          <h4>👁️ Visual, fixation-prone breeds</h4>
          <p>Collies and other herding types may lock onto movement or stare — eye contact with triggers can become a full fixation before the body moves. Watch for the eye-lock <em>before</em> the lunge; the precursor window matters even more. Access training and environmental rewards often land better than treat-chasing for dogs already wired to track motion. Extended face-to-face gazing with the owner carries its own risk — see <a href="#common-pitfalls">common pitfalls</a>.</p>
        </div>
      </div>

      <ul className="checklist">
        <li><strong>Reward currency varies:</strong> some breeds lean treat-motivated, others affection-motivated, others access-driven — see <a href="#rewards">Rewards</a> and <a href="#access">Access training</a>. Match the motivator to the dog, not the other way around</li>
        <li><strong>Household boundaries count:</strong> allowing a dog on the bed — or constant lap access — can blur the relationship frame and affect intimacy, sleep, and who leads the household rhythm. That is not moral judgment; it is structure. What you permit at home shapes what you get everywhere else — see <a href="#front-door">It starts at the front door</a> and <a href="#common-pitfalls">common pitfalls</a></li>
        <li><strong>Correction intensity:</strong> age and breed together set the floor — a soft adolescent staffy and a hard adult terrier may need the same technique with different firmness and recovery time. See <a href="#correction-intensity">calibration in Dog language</a></li>
        <li><strong>When in doubt:</strong> hold the standard, soften the drama. Relentlessness is not harshness</li>
      </ul>

      <h3 id="breed-age-intensity">📏 Age × temperament: how hard the hand speaks</h3>

      <p>The universal structure does not change; the volume of the hand does. Use this alongside <a href="#dog-language">Dog language &amp; gruff correction</a> — not as permission to go soft on standards, but as guidance on delivery:</p>

      <div className="two-col">
        <div className="col-card">
          <h4>🐶 Puppies</h4>
          <p>Elastic nervous system, short capacity — firmness yes, shocking squeeze rarely. Correct in the act; keep sessions short and rebuild quickly with calm neutrality.</p>
        </div>
        <div className="col-card">
          <h4>😤 Adolescents</h4>
          <p>Testing boundaries hard — mounting, barging, selective deafness. A firmer line is often needed; still not personal, still instant release. See <a href="#symptom-glossary">Symptom glossary</a>.</p>
        </div>
      </div>

      <div className="two-col">
        <div className="col-card">
          <h4>🐕 Adults with trauma or shutdown history</h4>
          <p>Lighter entry, slower arc, structure without flooding. Escalating to shocking physical correction can confirm the world is unsafe — see <a href="#trauma-signals">Trauma signals</a> and <a href="#rehabilitation-patterns">Rehabilitation patterns</a>.</p>
        </div>
        <div className="col-card">
          <h4>💪 Confident, pushy adults</h4>
          <p>Entrenched habits may need more firmness from the same technique — especially when boundary negotiation has become a game. Clingy breeds vs hard terriers: same tools, different firmness and recovery time. Privileged large breeds, counter-surfers, and entitled attention-demanders are usually on the <a href="#trauma-hardship-calibration">hardship</a> path — not the trauma path — and need intentional boundaries, not softer handling.</p>
        </div>
      </div>

      <p>Breed is not an excuse for bad behaviour — it is context for reading signals and choosing the right currency. If your dog sits at an extreme of temperament, mention it in sessions so the approach can be tuned without dropping the method.</p>

      <div className="callout" id="distraction-processing">
        <strong>👁️ Distraction processing window</strong>
        <p>On-lead, a dog may need a brief moment to notice and process an environmental distraction — a look toward a trigger, a pause at movement — before returning to heel on their own. Allow that window when the body stays loose and arousal is not building. If fixation locks in — stiffening, sustained stare, vocalising — step in within the <a href="#timing">one-second window</a> using the <a href="#butt-push">butt push</a> or <a href="#leash-jerk">downward jerk</a>. This is not the same as the <a href="#check-in-seven">seven-second check-in</a>, which applies after earned off-lead release. Calibrate the allowance to age and temperament — adolescents and puzzle-driven types often benefit from a slightly longer self-regulation beat; confident pushy dogs may need a tighter line.</p>
      </div>

      <h3 id="common-pitfalls">⚠️ Common pitfalls: the human-baby trap</h3>

      <p>Many owners love their dogs deeply — and unconsciously raise them like human babies: extended eye gazing, constant lap or carry time, baby talk, and a relationship with no clear leadership frame. Dogs are not children. They read attention, proximity, and gaze differently from us, and several classic patterns predictably backfire — often in ways that look breed-specific once you know what to watch for.</p>

      <p>These pitfalls are common, not shameful, and they <em>can</em> be addressed with structure and consistency. They are still worth avoiding from the start: undoing learned dependency and distorted attachment is slower and harder on everyone than building the right frame early.</p>

      <div className="two-col">
        <div className="col-card">
          <h4>👀 Collies and extended eye gazing</h4>
          <p>The long, soft mutual stare many owners use with infants is especially potent for visual, herding types. A collie raised on face-to-face gazing may learn to treat their person as something beyond ordinary — an idealised, ever-present figure — rather than a calm leader who comes and goes.</p>
          <p>Leave the room and they may vocalise persistently, refuse food, or show what looks like depression. It is often attachment distortion, not a medical mystery. Structure, <a href="#access">access training</a>, reduced face-gazing intimacy, and environmental outlets can rebuild a healthier frame — but prevention is far easier than repair.</p>
        </div>
        <div className="col-card">
          <h4>💔 Staffy-types and emotional hostage dynamics</h4>
          <p>Intense baby-style nurturing without boundaries amplifies what is already a people-focused temperament. The dog becomes an emotional mirror: corrections feel like betrayal, separation feels like abandonment, and the household quietly revolves around managing their distress.</p>
          <p>Warmth without structure is not kindness here — it is instability. Hold the standard with calm, matter-of-fact affection. Do not negotiate with crying or guilt. Rebuild quickly after a reset; see <a href="#breed-temperament">breed temperament</a> for delivery notes.</p>
        </div>
        <div className="col-card">
          <h4>😏 The guilt / sass trap</h4>
          <p>Social media loves the &quot;sassy side-eye&quot; — but <strong>whale eye</strong> (head turned away, whites visible, eyes locked on you) is a physiological stress response, not comedy or human guilt. The head avoids conflict while prey drive forces monitoring of a perceived threat.</p>
          <p>Scolding, laughing, or forcing spatial compliance here validates panic and can trigger severe defensive bites. Create space instead — see <a href="#symptom-glossary">Symptom glossary</a>. The same trap applies to tucked tails and appeasement gestures misread as &quot;guilty&quot; behaviour.</p>
        </div>
      </div>

      <div className="callout">
        <strong>🐕 Other breed patterns worth naming</strong>
        <p><strong>Terriers and high-drive working types:</strong> treating the dog as a perpetual lap companion while denying sniff, run, and problem-solving outlets builds frustration that surfaces as fixation, reactivity, or "naughty" destruction — not bad character. <a href="#access">Access training</a> is often the right currency.</p>
        <p><strong>Guardian and alert breeds:</strong> framing every wary glance as "protective love" and rewarding vigilance with constant reassurance can entrench anxiety. <a href="#owner-mindset">Calm leadership</a> and <a href="#access">earned access</a> matter more than comfort-talk.</p>
        <p><strong>Sighthounds and chase types:</strong> calm — even lazy — at rest, then an explosive chase trigger when movement flashes. No correction outruns a launched chase; the work happens in the precursor window (<a href="#timing">Timing</a>), and their soft temperament means harsh delivery shuts them down rather than teaching them.</p>
        <p><strong>Spitz and sled types:</strong> independent, endurance-driven, and famously vocal, with weak default recall and strong escape instincts. Repetition drills bore them into defiance — <a href="#access">earned access</a> and structured outlets are the currency, and thresholds and fences are part of the training picture, not an afterthought.</p>
        <p><strong>Scenthounds and nose-led types:</strong> when the nose engages, the ears switch off — failed recall on scent is biology, not defiance. Train recall <em>before</em> the nose locks on, use a <a href="#treat-diagnostic">reserved high-value treat</a> (most are strongly food-motivated), and read baying as communication rather than naughtiness.</p>
        <p><strong>Giant and livestock guardian breeds:</strong> bred to make decisions without instruction and slow to mature — independence is the design, not stubbornness. Their size makes <a href="#leash">leash manners</a>, <a href="#front-door">door thresholds</a>, and calm greetings non-negotiable from puppyhood: habits that are cute at eight kilograms are dangerous at sixty. A highly privileged life without boundaries often produces an entitled adult who needs <a href="#trauma-hardship-calibration">intentional hardship</a>, not trauma-sensitive softness.</p>
        <p><strong>Small breeds:</strong> carrying, hand-feeding, and excusing pushy behaviour because they are "cute" often produces a dog that cannot tolerate boundaries from anyone — including you.</p>
      </div>

      <ul className="checklist">
        <li><strong>Prolonged eye-gazing</strong> as a bonding ritual — powerful for some breeds, corrosive for others</li>
        <li><strong>Baby talk</strong> replacing clear cues and calm approval</li>
        <li><strong>Everything for free</strong> — no earned access at <a href="#front-door">doors</a>, meals, or on the lead (<a href="#access">Access training</a>)</li>
        <li><strong>Bed and lap access</strong> without household leadership — see <a href="#breed-temperament">household boundaries</a></li>
        <li><strong>Over-sheltering</strong> from normal dog learning — avoiding other dogs, novelty, or correction out of misplaced protection (<a href="#dog-meetings">Dog meetings</a>)</li>
        <li><strong>Humanising distress</strong> — interpreting every vocalisation as sadness to be soothed rather than information to read (<a href="#symptom-glossary">Symptom glossary</a>)</li>
      </ul>

      <p>If you recognise this in your household, it is fixable. The method in this guide — <a href="#access">access</a>, <a href="#timing">timing</a>, <a href="#corrections">corrections without drama</a>, and <a href="#speaking-aloud">speaking structure aloud</a> — rebuilds the relationship frame. Mention it in sessions so the recovery plan matches the dog you actually have, not the dog you wish you had started with.</p>

      <h3 id="pushy-space-games">👊 Pushy space games (handler-directed)</h3>

      <p>Dogs test rank and access on humans too — not only on other dogs. Two patterns show up constantly in households that excuse pushy behaviour as affection or excitement. Learn to name them early; they belong on the <a href="#im-over-it">I'm over it</a> line, not the sympathy line.</p>

      <div className="two-col">
        <div className="col-card">
          <h4>😠 Mean mug</h4>
          <p>Prolonged, hard, unblinking staring at you or another animal — a non-verbal stare contest. The dog freezes, may lower the head slightly, and locks eyes. They are waiting to see who looks away first. If you back down, flinch, or laugh it off, they read it as a win.</p>
          <p><strong>Not play:</strong> true play is loose and bouncy — elbows down, rear up, fluid movement, often with a wagging tail. A dominance stare is rigid. Do not answer with a stare-back battle; break contact with calm spatial pressure or a redirect inside the <a href="#timing">one-second window</a> — <a href="#butt-push">butt push</a>, <a href="#collar-snatch">collar grab</a>, or position reset as appropriate.</p>
        </div>
        <div className="col-card">
          <h4>🚪 Displacing</h4>
          <p>Using the body to move a human out of a space or take over what the human is doing. Common forms:</p>
          <ul className="checklist">
            <li><strong>Couch takeover</strong> — nudging, squeezing, or pushing until you vacate your exact spot</li>
            <li><strong>Wedge</strong> — forcing between you and a partner or another dog to break up contact</li>
            <li><strong>Path block</strong> — planting in a doorway or hallway so you walk around them</li>
            <li><strong>Steer lean</strong> — leaning full weight into your leg on walks to redirect where you go; often the most common form</li>
          </ul>
          <p>The intent is a claim on a resource — the best seat, your attention, or right-of-way. Making you move is how they take ownership. This is not cuddles; in <a href="#context-of-contact">training mode</a>, reset position and hold the line — see <a href="#leash">Leash &amp; line</a> and <a href="#i-dont-care">I don't care</a>.</p>
        </div>
      </div>

      <div className="callout" id="dominance-modern-science">
        <strong>📚 A note on &ldquo;dominance&rdquo; and modern science</strong>
        <p>
          L. David Mech&apos;s 1999 correction of early captive-wolf studies dismantled the myth that dogs are
          constantly plotting a violent wolf-pack coup to become &ldquo;alpha,&rdquo; and the American Veterinary
          Society of Animal Behavior (AVSAB) explicitly cautions against adversarial dominance suppression. Gold
          Standard agrees completely on that biology. When this guide uses terms like &ldquo;dominance,&rdquo;
          &ldquo;rank,&rdquo; or &ldquo;alpha,&rdquo; it is shorthand for <strong>resource-control and spatial
          entitlement inside a leadership vacuum</strong> (<strong>social privilege without social
          responsibility</strong>) &mdash; the dog having learned that blocking doorways, claiming couches, leaning, or
          hard-staring decides what happens next. Ethologists continue to document formal dominance and submission
          signals <em>between dogs</em> (e.g., van der Borg et al., 2015), whereas with humans the issue is
          impulse control and uncalibrated household boundaries. Either way, the fix is identical: earned access,
          calm predictability, and clear structure &mdash; never a confrontational ego battle.
        </p>
      </div>

      <h3 id="three-second-pause">⏸️ The three-second pause</h3>

      <p>Before you pet your dog, call them over, or move toward them — pause for three seconds. Use that brief moment to read what their body is actually saying: ear position, eye softness, where their weight sits. Weight shifted back, ears pinned, or a turned head means they are not ready. A loose body with weight forward and soft eyes means safer to engage.</p>

      <p>Failing to read these micro-signals pushes dogs into interactions they cannot comfortably exit. Over time that creates <a href="#learned-helplessness">learned helplessness</a> — the dog stops signalling because signalling did not work. What owners then call "snapping out of nowhere" is often the end of a conversation they never learned to hear. Cross-check every pause against the <a href="#symptom-glossary">Symptom glossary</a> below.</p>

      <ul className="checklist">
        <li>Pause before touch, approach, or calling over — not only around strangers</li>
        <li>Read ears, eyes, and weight distribution before you decide to engage</li>
        <li>Read audio cues too — a deep sigh with half-closed eyes and loose muscles usually means decompression; a sigh while wide-eyed, upright, and staring at you often means they have given up waiting and are still loading pressure</li>
        <li>Weight back or stiff posture = create space; do not push through</li>
        <li>When in doubt, wait — the dog will tell you when they are ready</li>
      </ul>

      <h3 id="touch-saturation">🖐️ Touch saturation and the consent test</h3>

      <p>Dogs love being petted — until they do not. Touch is a reward only while the dog wants it; past a certain threshold it stops being comfort and becomes a demand the dog has to tolerate. In a busy household — especially one with several children — a dog can be touched, patted, nudged, and leaned on far more than the average dog, and saturation is not just possible, it is likely. A pup that resists being handled by certain people is often not being "grumpy": it is protecting a nervous system that has had enough.</p>

      <p>The trap is that a sweet, please-driven dog will endure petting it does not want because it wants to be a "good dog." It sits there stiffening, yawning, or lip-licking while the human reads the stillness as enjoyment. Forcing the dog to stay in that spot builds a negative association — interacting with certain people becomes a chore rather than a bond, and a fresh neurosis path opens up.</p>

      <div className="callout">
        <strong>🤝 The consent test (two-hand / five-second rule)</strong>
        <p>Pet the dog with one or two hands for about five seconds, then <strong>stop</strong> and take your hands away. If the dog leans back in, nudges, or re-initiates, the answer is yes — carry on. If it stays still, turns away, ducks the reaching hand, or walks off, the answer is no — respect it. This single habit prevents sensory burnout and makes the affection that does happen genuinely mutual.</p>
      </div>

      <p>Behind the test sits one honest question: <strong>"Am I touching this dog for me, for them, or for both?"</strong> When the touch is purely for the human — a self-soothing habit, a stress regulator, a reflex — you are extracting your own touch needs at the dog's expense, and the relationship quietly flips from partnership to extraction. Touching for both is the goal; touching only for you is the warning sign.</p>

      <p>This applies to every breed, but the risk is weighted. Conflict-avoidant, hyper-intelligent, people-pleasing types — and small dogs whose boundaries get violated more often precisely because they are "cute" and easy to scoop up — reach saturation quietly and pay for it later. See <a href="#breed-temperament">breed temperament</a> for where this lands hardest, and <a href="#learned-helplessness">learned helplessness</a> for what happens if the signals keep getting ignored.</p>

      <h3 id="learned-helplessness">🥀 Learned helplessness: the shutdown dog</h3>

      <p>When a dog's subtle boundaries — turning the head, stiffening, lip-licking — are repeatedly overridden, it learns that its signals do not matter. So it stops sending them. The dog goes still and lets itself be handled, lying like a stuffed animal while a child smothers it. Owners read this as a calm, tolerant, "bombproof" dog. It is not calm. Its stress hormones are through the roof; it has simply given up trying to change the outcome. That is <strong>learned helplessness</strong>, and left running it drains the natural playfulness out of a dog and leaves a flat, chronically stressed baseline.</p>

      <p>This is a shutdown of overload, not stubbornness — the same read as the traumatised nervous system on the <a href="#trauma-hardship-calibration">correction scale</a>. The danger is that a still dog looks like a solved dog, so the pressure keeps coming. When the please-driven default finally cannot hold, the neurosis surfaces along one of a few predictable paths:</p>

      <div className="two-col">
        <div className="col-card">
          <h4>🫥 Strategic avoidance</h4>
          <p>A bright dog maps who does what and starts pre-empting it — slipping under tables, behind couches, or into quiet corners, and quietly leaving the room when a particular person enters. It buys safety by disappearing, and the bond with those people erodes. See <a href="#symptom-strategic-avoidance">strategic avoidance</a> in the symptom index.</p>
        </div>
        <div className="col-card">
          <h4>🛡️ Guarding a safe space or person</h4>
          <p>Feeling vulnerable to touch from anyone at any time, the dog anchors to one spot or one adult and defends it — stiffening or growling when a child approaches its crate, bed, or lap. It is not being mean; it is defending the last boundary it feels it has. See <a href="#symptom-guard-safe-space">guarding a safe space</a>.</p>
        </div>
        <div className="col-card">
          <h4>💥 The "sudden" snap</h4>
          <p>The most dangerous path, because the buildup is invisible to most people. A dog pushed past saturation for months while practising helplessness eventually boils over — a child leans in for a hug and the dog snaps "out of nowhere." In reality it gave hundreds of silent warnings and finally used the only tool left. Small, cute dogs get their boundaries crossed more, which makes this escalation tragically common. See <a href="#symptom-shutdown-tolerate-touch">freeze-and-tolerate</a>.</p>
        </div>
        <div className="col-card">
          <h4>🌀 Displacement neuroses</h4>
          <p>Anxious energy that cannot escape the touch has to go somewhere: obsessive paw-licking or leg-chewing (sometimes to raw sores), compulsive pacing, or a spike in separation anxiety as the dog becomes codependent on whichever adult actually protects its space. See the <a href="#symptom-expression-index">Symptom index</a>.</p>
        </div>
      </div>

      <p>The takeaway: for a sensitive, please-driven dog the risk is rarely that it becomes a bully — it is that it becomes an anxious, hyper-vigilant nervous wreck that reads human hands as a demand rather than a comfort. Holding the <a href="#touch-saturation">consent boundary</a> now protects both the dog's mental health and the safety of the people around it. Rebuild through the <a href="#three-second-pause">three-second pause</a>, earned contact, and — where a loop has already formed — the <a href="#rehabilitation-patterns">substitution path</a>.</p>

      <h3 id="context-of-contact">🛋️ The context of contact: training mode vs living mode</h3>

      <p>Structural corrections and spatial pressure — the <a href="#butt-push">butt push</a>, <a href="#collar-snatch">collar grab</a>, pushing a dog off your space — are for <strong>training mode</strong>: active work, thresholds, greetings, corrections, and new exposures. They yield accountability when the dog is testing boundaries or loading arousal.</p>

      <p><strong>Living mode</strong> is different. When the household is at peace and the dog voluntarily leans their full weight against your legs during rest, that is often an ultimate expression of trust — a tool for security, not dependency. Pushing a dog away during a calm living-mode moment can shatter that trust. The <a href="#gold-standard-rule">Gold Standard Rule</a> is not about being cold or mechanical; it is about absolute clarity so the dog can step into their role as a peaceful centerpiece of the home.</p>

      <div className="two-col">
        <div className="col-card">
          <h4>🏋️ Training mode</h4>
          <p>Outings, doorways, greetings, corrections, new exposures, <a href="#ready-stance">ready stance</a> active. No leaning for support — the dog stands on their own feet and self-regulates. See <a href="#social-regulation">self-regulation around other dogs</a>.</p>
        </div>
        <div className="col-card">
          <h4>🛋️ Living mode</h4>
          <p>Household calm, both decompressed, dog chooses contact with a loose body. Accept firm, calm contact — do not push away. Structural corrections are inappropriate here.</p>
        </div>
      </div>

      <ul className="checklist">
        <li><strong>Demand lean</strong> at a threshold or during active work = training-mode dependency — create space</li>
        <li><strong>Trust lean</strong> during rest with loose muscles = living-mode security — accept it</li>
        <li>When unsure which mode you are in, read the body first — see <a href="#three-second-pause">three-second pause</a> and <a href="#symptom-glossary">Symptom glossary</a></li>
        <li>Clingy breeds need both: structure in training mode and warmth in living mode — see <a href="#breed-temperament">breed temperament</a> and <a href="#trust-not-just-love">Trust, not just love</a></li>
      </ul>

      <h3 id="needs-vice-vocabulary">🧭 Canine pattern tracing — needs &amp; vice vocabulary</h3>

      <p>
        <em>
          Useful for kinesiology pattern tracing — and more generally for supporting awareness of what may sit
          under behaviour.
        </em>
      </p>

      <p>
        When a dog&apos;s pattern is hard to name, hold this vocabulary as a tracing lens: which unmet need
        might be driving the loop, and which vice-form expression is showing on the surface. Use it alongside
        the <a href="#symptom-glossary">Symptom glossary</a> and{' '}
        <a href="#dog-tantra-reading">somatic reading</a> — not as a diagnosis, and not as permission to soften
        structure.
      </p>

      <div className="two-col">
        {NEEDS_CATEGORIES.map((category) => (
          <div className="col-card" key={category.id}>
            <h4>{category.label}</h4>
            <p>{category.terms.join(', ')}</p>
          </div>
        ))}
      </div>

      <div className="callout">
        <strong>Negative / vice forms / expressions</strong>
        <p>{VICE_EXPRESSIONS.join(', ')}</p>
      </div>

      <h3 id="symptom-glossary">📋 Symptom glossary</h3>

      <p>These signals overlap. Context — what just happened, who is present, heat vs stress — matters as much as the gesture itself. Use this as a working reference, not a verdict.</p>

      <div className="pillars guide-glossary">
        <table className="pillars-table" aria-label="Dog behaviour signals and typical meanings">
          <thead>
            <tr>
              <th scope="col">Signal</th>
              <th scope="col">Typical meaning</th>
              <th scope="col">Age &amp; context notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Lip licking</strong></td>
              <td>Displacement or appeasement — nervous system processing stress, uncertainty, or a recent correction. Compulsive handler or self-licking that worsens under No/Stop — see <a href="#symptom-expression-index">Symptom index</a></td>
              <td>Very common in puppies and in dogs rebuilding trust; watch what happened in the second before</td>
            </tr>
            <tr>
              <td><strong>Panting</strong></td>
              <td>When there is no heat or exertion, usually stress arousal — the body cooling an activated mind</td>
              <td>Adolescents pant easily under social pressure; distinguish from a dog that genuinely needs water or shade</td>
            </tr>
            <tr>
              <td><strong>Mouthing</strong></td>
              <td>Exploration and play in young dogs; in older dogs often demand for attention, overstimulation, or anxiety</td>
              <td>Exploration and play in young dogs; in older dogs often demand for attention, overstimulation, or anxiety. Pushy mouthing — <a href="#collar-snatch">collar grab</a>; insecure contact-seeking — <a href="#symptom-expression-index">Symptom index</a></td>
            </tr>
            <tr>
              <td><strong>Forgetting commands</strong></td>
              <td>Cognitive overload during learning — the brain drops rehearsed behaviour under pressure, not necessarily defiance</td>
              <td>Normal in intensive phases; shorten the ask, reduce distractions, and rebuild from the last solid win</td>
            </tr>
            <tr>
              <td><strong>Mounting</strong></td>
              <td>Often rank, arousal, or overstimulation — not always sexual. A push into social space</td>
              <td>Spikes in adolescence; may increase when structure loosens or excitement runs high</td>
            </tr>
            <tr>
              <td><strong>Shoulder barging</strong></td>
              <td>Testing rank or momentum — pushing past you or into another dog's space</td>
              <td>Common in confident adolescents; treat as information and correct early, not as a personality flaw — <a href="#collar-snatch">collar grab</a> or <a href="#butt-push">butt push</a> depending on the behaviour</td>
            </tr>
            <tr>
              <td><strong>Yawning</strong></td>
              <td>Displacement stress — tension release or self-regulation attempt, not necessarily tiredness</td>
              <td>Often seen at thresholds: doorways, greetings, before a correction lands</td>
            </tr>
            <tr>
              <td><strong>Shake-off</strong></td>
              <td>Reset after stress — the dog marking that a moment has passed</td>
              <td>After a correction or tense greeting can mean recovery; repeated shake-offs without settling may mean ongoing load</td>
            </tr>
            <tr>
              <td><strong>Tail down or tucked</strong></td>
              <td>Fear, deference, or submission — yielding space; early sign tension is one-sided</td>
              <td>Trauma history can keep the tail low long after the moment passes; don't assume guilt — read safety</td>
            </tr>
            <tr>
              <td><strong>Submissive urination</strong></td>
              <td>Deference under pressure — often greeting, looming, or sharp voice</td>
              <td>More common in young or traumatised dogs; lower your energy and rebuild confidence through small wins</td>
            </tr>
            <tr>
              <td><strong>Play bow</strong></td>
              <td>Invitation to play when the body stays loose — elbows down, rear up, bouncy or fluid movement, often with a wagging tail</td>
              <td>A stiff bow with a fixed stare is not a reliable play invitation — it may be appeasement, stress, calming, or predatory arousal. Distinguish from the <strong>prayer position</strong> below. Read tail, movement, reciprocity, and what happens next</td>
            </tr>
            <tr>
              <td><strong>Prayer position</strong></td>
              <td>Rigid front-down stretch held in place — stressed eyes, tail often down — a desperate medical signal, not a greeting bow</td>
              <td>Can indicate severe abdominal pain or life-threatening pancreatitis. Contact a vet urgently; do not treat as play or appeasement. Loose bow + wag = behavioural; rigid hold + stare = medical until proven otherwise</td>
            </tr>
            <tr>
              <td><strong>Eye contact (duration)</strong></td>
              <td>Brief soft glances = check-in and pack awareness. Hard, sustained stare = challenge or fixation — handler-directed <a href="#pushy-space-games">mean mug</a> is a rank stare contest, not affection</td>
              <td>The <a href="#check-in-seven">seven-second check-in</a> is healthy attention; a locked stare at another dog is an early conflict flag — see <a href="#dog-meetings">Dog meetings</a></td>
            </tr>
            <tr>
              <td><strong>Mean mug</strong></td>
              <td>Rigid freeze, head slightly lowered, hard unblinking stare at handler or animal — non-verbal challenge; who looks away first</td>
              <td>Not loose play — break with spatial pressure or redirect, not a stare-back contest. See <a href="#pushy-space-games">pushy space games</a></td>
            </tr>
            <tr>
              <td><strong>Displacing</strong></td>
              <td>Body used to move a human — couch takeover, wedge between people, path block, or <strong>steer lean</strong> on walks</td>
              <td>Claim on space or attention, not cuddles. Reset position; do not yield the seat, path, or walk direction — <a href="#pushy-space-games">pushy space games</a>, <a href="#leash">Leash &amp; line</a></td>
            </tr>
            <tr>
              <td><strong>Stiffening / freeze</strong></td>
              <td>Precursor to reaction — the body locks before bark, lunge, or snap</td>
              <td>Catch here if you can; once fully escalated, you are often inside the <a href="#timing">one-second window</a> already — use the <a href="#butt-push">butt push</a> or <a href="#collar-snatch">collar grab</a> as appropriate</td>
            </tr>
            <tr>
              <td><strong>Whale eye</strong></td>
              <td>Whites of the eyes visible, head turned away — extreme anxiety, discomfort, or conflict avoidance</td>
              <td>Often misread as &quot;sass&quot; or guilt on social media; biologically the head avoids conflict while the eyes monitor a perceived threat. Do not scold or force interaction — create space. See <a href="#common-pitfalls">guilt / sass trap</a> and <a href="#three-second-pause">three-second pause</a></td>
            </tr>
            <tr>
              <td><strong>Demanding paw</strong></td>
              <td>Forceful, repeated pawing for attention or a dopamine hit — demand behaviour, not affection</td>
              <td>Rewarding it builds a loop with no off-switch. Become a rock: look away, fold arms, withhold attention until calm — see <a href="#rewards">Rewards</a>. Distinguish from anxious contact — <a href="#behavior-driver-calibration">Driver calibration</a></td>
            </tr>
            <tr>
              <td><strong>Sigh</strong></td>
              <td>Highly contextual audio cue — meaning depends entirely on body state at the same moment</td>
              <td>Half-closed eyes + loose muscles + deep sigh = physiological off-switch, dog feels safe. Wide-eyed + upright + sigh while staring at you = disappointed pressure still loading. Pair with <a href="#three-second-pause">three-second pause</a></td>
            </tr>
            <tr>
              <td><strong>Stiff posture / weight back</strong></td>
              <td>Braced body with weight shifted rearward — not ready for interaction or approach</td>
              <td>Common before greetings, vet handling, or when a stranger reaches; create distance rather than push through</td>
            </tr>
            <tr>
              <td><strong>Trigger vocalising (indoors)</strong></td>
              <td>Frantic yapping or barking at movement outside — often a learned loop to earn outdoor access, not anxiety to soothe</td>
              <td>Common in puzzle-driven adolescents; do not open the door to stop the noise — see <a href="#front-door">It starts at the front door</a></td>
            </tr>
            <tr>
              <td><strong>Helicopter tail (high arousal)</strong></td>
              <td>Fast circular wagging at greetings — excitement dysregulation, not calm happiness</td>
              <td>Matching this energy at the door raises the arousal baseline; wait for settled body before engaging — see <a href="#home-return">coming home</a></td>
            </tr>
            <tr>
              <td><strong>Freeze-and-tolerate (shutdown under touch)</strong></td>
              <td>Goes still and endures petting or handling like a stuffed animal — not relaxation but a flooded, shut-down nervous system that has given up signalling</td>
              <td>Read the body: loose and soft = enjoying it; still but stiff, tense, or lip-licking = <a href="#learned-helplessness">learned helplessness</a>. Run the <a href="#touch-saturation">consent test</a>; do not mistake tolerance for consent</td>
            </tr>
            <tr>
              <td><strong>Strategic avoidance / leaving</strong></td>
              <td>Quietly gets up and leaves, or hides under tables and behind couches, when a specific person approaches — pre-empting unwanted handling</td>
              <td>Often follows <a href="#touch-saturation">touch saturation</a>; the bond erodes if ignored. Let the dog opt out, reduce handling volume, rebuild with the <a href="#three-second-pause">three-second pause</a></td>
            </tr>
            <tr>
              <td><strong>Ducking the head reach</strong></td>
              <td>Turns or leans the head away from a reaching hand — a clear consent "no", not shyness to push past</td>
              <td>Reach for the chest or side, not over the skull; if the dog still ducks, do not touch. Common precursor to freeze-and-tolerate when overridden repeatedly</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 id="trauma-signals">💙 Trauma signals</h3>

      <p>Dogs with difficult history may show amplified versions of the same signals — flinching, cowering, bolting, shutdown, or sudden guarding. These are not manipulations. They are a nervous system that learned the world was unsafe.</p>

      <h4 id="trauma-vs-hardship">Trauma vs. hardship</h4>

      <p>
        Before you choose how hard to correct, diagnose which bucket you are in. <strong>Trauma damages the nervous system.</strong>{' '}
        <strong>Hardship builds character.</strong> They are not the same problem and they do not get the same response.
        Misreading a pampered, entitled dog as traumatised keeps bad behaviour alive; misreading a genuinely overloaded
        nervous system as defiance can confirm the world is unsafe.
      </p>

      <h4 id="true-canine-trauma">Redefining canine trauma</h4>

      <p>
        Stop defaulting to stories like <em>he must have been hit by a man</em> — that history is over-diagnosed and often
        wrong. True trauma is sustained sensory overload or intense threat to a <em>developing</em> nervous system. Common
        real sources include:
      </p>

      <ul className="checklist">
        <li>
          <strong>Acoustic overload:</strong> puppies whelped in outdoor kennels with constant, echoing barking from weeks
          1–8 — the auditory system never got quiet
        </li>
        <li>
          <strong>Cargo transit shock:</strong> the sensory terror of multi-day international or inter-island air freight —
          isolation, noise, vibration, and helplessness at a critical developmental window
        </li>
        <li>
          <strong>Context shock:</strong> re-homing a street or rural field dog into a modern home where standard features
          — hardwood floors, ceiling fans, glass doors — trigger acute existential panic
        </li>
      </ul>

      <p>
        A dog showing trauma signals after one of these histories needs security-first structure — see the calibration
        below and <a href="#when-not-firmer">when firmer treatment is not appropriate</a>.
      </p>

      <h4 id="eight-week-separation">The 8-week separation adjustment</h4>

      <p>
        Separating an 8-week-old puppy from the litter is a massive psychological hardship in its own right — not trauma
        in the damage sense, but a real loss of littermate security. Where possible, <strong>paying the breeder to keep
        the puppy with mother and littermates until 12 weeks</strong> gives the nervous system four extra weeks to
        mature alongside natural maternal rejection and sibling calibration. When a pup does come home at 8 weeks, reject
        immediate, isolated night-time crate isolation as the default first move. Let the young puppy sleep close, warm,
        or in bed with the handler initially to mimic littermate security and establish fundamental safety before you
        build standalone independence.
      </p>

      <p>
        That early warmth is appropriate <a href="#context-of-contact">living mode</a> contact — not permission for
        lifelong dependency. Structure still arrives; it arrives after the nervous system knows it landed somewhere safe.
        For the full daily rhythm — sleep, toilet triggers, and behavioral design — see{' '}
        <a href="#puppy-phase">Puppy phase</a>.
      </p>

      <h4 id="trauma-hardship-calibration">Calibrating the correction scale</h4>

      <div className="two-col">
        <div className="col-card">
          <h4>Traumatised nervous system</h4>
          <p>
            Softer approach centred on security and clear, non-confrontational boundaries. Avoid overbearing or
            high-intensity discipline that causes the nervous system to spike and stay spiked. Structure still matters —
            inconsistency frightens more than firmness — but delivery must read as calm certainty, not assault.
            See <a href="#rehabilitation-patterns">Rehabilitation patterns</a> when a chronic stress loop is confirmed.
          </p>
        </div>
        <div className="col-card">
          <h4>Pampered / privileged dog</h4>
          <p>
            Dogs that have had <em>too damn easy of a life</em> — highly privileged large breeds, counter-surfers, entitled
            attention-demanders — need intentional hardship. You must comfortably act as that hardship: a firm,
            zero-nonsense knock-it-off via <a href="#collar-snatch">collar grab</a> or{' '}
            <a href="#verbal-correction">verbal correction</a> to teach frustration tolerance and respect for boundaries.
            See also <a href="#breed-temperament">breed variance</a> for delivery notes.
          </p>
        </div>
      </div>

      <ul className="checklist">
        <li>Structure still matters — inconsistency frightens a traumatised dog more, not less</li>
        <li>Do not flood: exposure must be controlled, with exits and wins built in — same principle as <a href="#expectations">controlled trigger exposure</a></li>
        <li>Watch for shutdown (still, unresponsive, refusing food or movement) as overload, not stubbornness — see <a href="#symptom-glossary">Symptom glossary</a></li>
        <li>Escalating to shocking physical correction on a trauma-signalling dog can confirm the world is unsafe — structure still matters; intensity must drop. See <a href="#trauma-vs-hardship">Trauma vs hardship</a> and <a href="#dog-language">Dog language</a> for when firmer treatment is and is not appropriate</li>
        <li>Progress may be non-linear; a bad day after a good week is common</li>
      </ul>

      <div className="dont" id="split-second-guardrail">
        <strong>🛑 Split-second calibration guardrail (when unsure, never guess upward)</strong>
        <p>
          Distinguishing fear-driven overload from privileged boundary-testing takes practice, and human adrenaline
          clouds judgement in a split second. <strong>If you are not sure which one you are looking at, never guess
          upward on the correction scale.</strong> Drop arousal through distance or calm reset, run the{' '}
          <a href="#diagnostic-sequence">3-step diagnostic sequence</a> and check{' '}
          <a href="#trauma-signals">trauma signals</a> when both of you are calm, and coach through higher-level
          calibration in person before applying firm physical corrections. Calibrated firmness clarifies boundaries;
          miscalibrated force on a fearful dog creates trauma.
        </p>
      </div>

      <h3 id="pack-guarding">🚪 Pack guarding: the bathroom follow</h3>

      <p>When your dog follows you into the bathroom and sits facing away from you, it is often not annoyance or pure separation anxiety — it is deep evolutionary pack behaviour. In the wild, eliminating leaves an animal completely vulnerable; the pack stands guard. Your dog views you as a valuable pack member worth protecting.</p>

      <p>Understanding this instinct helps shift resentment to clarity <em>before</em> you step into strict <a href="#access">access training</a> protocols. Understanding pack logic does not mean unlimited permission — thresholds still apply in training mode — but it reframes what you are seeing. See also <a href="#context-of-contact">training mode vs living mode</a> and <a href="#social-needs">Dog-to-dog dynamics</a> in the next part.</p>
      </div>
    </section>
  );
}
