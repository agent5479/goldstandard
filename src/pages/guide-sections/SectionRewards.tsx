export default function SectionRewards() {
  return (
    <section className="guide-section" id="rewards">
      <div className="guide-section-inner">
      <p className="section-num">11 — Rewards</p>
      <h2>🦴 Choose the right currency for your dog.</h2>

      <p>Before using treat-based training, understand whether your dog is actually food-motivated. Many are, but many aren't — particularly dogs that have been oversaturated with treats, or dogs whose primary drive is social, environmental, or prey-related. Breed tendencies matter: some lines lean heavily treat-focused; others respond far more to affection, access, or calm approval. Read <a href="#breed-temperament">breed temperament</a> alongside the individual dog in front of you. For rehabilitation timing — never reward the wrong trigger — see <a href="#behavioral-decoupling">Behavioral decoupling</a> and <a href="#symptom-expression-index">Symptom index</a>.</p>

      <h3 id="treat-diagnostic">🔍 Before you conclude the dog isn't food-motivated</h3>

      <p>A dog ignoring treats in training is usually a setup problem, not a temperament verdict. Run these checks in order before switching currency:</p>

      <ul className="checklist">
        <li><strong>Has the treat been overused?</strong> A treat handed out casually — as bribery, for every small behaviour, or "just because" — stops being currency. Familiarity drains its value</li>
        <li><strong>Is the dog actually hungry?</strong> Training straight after a meal, or with kibble available all day, removes the appetite the reward depends on. For puppies, ditch the bowl and measure the daily ration into training sessions — see <a href="#puppy-behavior-design">Puppy behavioral design</a></li>
        <li><strong>Is a favourite reserved for training only?</strong> The dog's single most-loved treat should appear in training sessions and nowhere else — not on walks, not at settling time</li>
        <li><strong>Only then, read temperament.</strong> If the setup is right and food still doesn't land, the dog may genuinely lean access-, play-, or socially-oriented — see <a href="#breed-temperament">breed temperament</a> and the orientation signals below</li>
      </ul>

      <div className="dont">
        <strong>⚠️ Don't abuse the treat exploit</strong>
        <p>The ultimate treat must never be overused, or it loses its value — <strong>the rarity supports the process</strong>. Reserve one rare, high-value reward exclusively for training sessions: dried liver, fish biscuits, or a single favourite kept scarce on purpose. If it is given freely through the day, it stops working inside the <a href="#timing">association window</a> exactly when you need it most.</p>
      </div>

      <h3 id="go-get-recall">🦴 The go-get method for recall training</h3>

      <p>For building recall in training — not the joyless pursuit after a bolt — use the <strong>go-get</strong> method with treats, not affection alone. Throw or place a high-value treat a short distance away, let the dog move toward it, then call them back before they reach it or as they turn. When they come, reward with the treat at your feet — not with excited cuddling that re-elevates the energy.</p>

      <p>Treats give a clear, repeatable currency for the association window — see <a href="#timing">Timing</a> above. The go-get treat must be the <a href="#treat-diagnostic">reserved training currency</a> — a favourite the dog gets in sessions and nowhere else — not an everyday snack whose value has been drained by overuse. Affection can follow once the dog is calm at your side — see <a href="#love-at-the-right-time">Love at the right time</a>; during training, the go-get pattern needs something the dog will reliably work for. Keep sessions short, reset the distance if they blow past you, and build until the recall lands inside the one-second rule without the treat visible every time.</p>

      <h3 id="treat-handler-reinforcement">🎯 Treats as handler reinforcement — not distance marking</h3>

      <p>
        When food is part of training, it is not used to <em>mark</em> or bridge behaviours at a distance — tossing treats ahead to keep the dog moving, or feeding every few steps of heel as a running bribe. That teaches the dog to gamify the walk: perform only when the cue or treat machine is actively firing, or position themselves to beg rather than relax into the baseline.
      </p>

      <p>
        Instead, treats — when used at all — make <strong>you</strong> a generalized place of reinforcement: the dog orients to the handler, compliance lands at your feet or at your side, and the real life reward is often <a href="#access">access</a> continuing. See the <a href="#go-get-recall">go-get recall</a> pattern for a structured exception in recall building.
      </p>

      <p>
        <strong>The window closes fast.</strong> If the dog glances at you and immediately looks away before you can deliver, you do not chase them with a treat — the moment has passed. Reward orientation and compliance while it is still offered, or withhold and reset. A dog that checks in and checks back out is negotiating, not learning.
      </p>

      <div className="two-col">
        <div className="col-card">
          <h4>🦴 If using treats</h4>
          <p>Use a rare, high-value treat your dog hasn't been overexposed to — and keep it training-only. Dried liver is reliable for most dogs. Fish cat biscuits work well for others. For calm crate or wind-down enrichment (outside active training), a frozen Kong with wet food or <strong>xylitol-free peanut butter</strong> works well.</p>
        </div>
        <div className="col-card">
          <h4>🔓 If not using treats</h4>
          <p>Identify what your dog actually wants — usually access, play, or social interaction. Use that. A dog that wants to run gets to run when it behaves. A dog that wants to greet gets to greet when it's calm. For environmental drives, <a href="#access">Access training</a> is often the primary currency.</p>
        </div>
      </div>

      <h3 id="orientation-signals">🧭 Reading what your dog actually wants</h3>

      <p>Each orientation shows itself in everyday behaviour. Watch for these signals before deciding which currency to train with:</p>

      <div className="pillars">
        <table className="pillars-table" aria-label="Reward orientation signals and matching currency">
          <thead>
            <tr>
              <th scope="col">Orientation</th>
              <th scope="col">Typical signals</th>
              <th scope="col">Currency to use</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>🦴 Food</strong></td>
              <td>Works hard for the reserved treat and eats it promptly in training — when rarity and hunger are set up correctly</td>
              <td>Reserved high-value treat; the <a href="#go-get-recall">go-get recall</a> pattern</td>
            </tr>
            <tr>
              <td><strong>🔓 Access / environmental</strong></td>
              <td>Pulls toward sniffing, fixates on movement, frustrated or destructive when denied outlets</td>
              <td>Earned off-leash time, sniff, run — <a href="#access">Access training</a></td>
            </tr>
            <tr>
              <td><strong>🎾 Play</strong></td>
              <td>Brings toys, pounces, lights up at movement games</td>
              <td>A brief burst of play as the earned reward, then back to calm</td>
            </tr>
            <tr>
              <td><strong>🤗 Social / affection</strong></td>
              <td>Seeks contact, responds strongly to calm approval — common in people-focused breeds</td>
              <td>Calm affection after correct behaviour — never during reactivity</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>Match the motivator to the dog, not the other way around. The currency can change as the dog matures or as treats are rotated — keep reading the dog in front of you.</p>

      <div className="dont">
        <strong>🗣️ Note on verbal praise</strong>
        <p>"Good boy" during or just after a reactive episode rewards the episode. Save verbal praise for calm, correct behaviour — and use it calmly, not in an excited tone that re-elevates the dog's energy. The same applies to shushing or reassuring during a reaction (<a href="#corrections">Corrections overview</a>, <a href="#owner-mindset">Owner mindset</a>).</p>
        <p>Correct compliance is the expected baseline — not an event that earns a celebration every time. If you deliver active praise each time the dog returns to heel or holds position, puzzle-driven and access-oriented dogs may learn to <em>delay</em> compliance to trigger a predictable praise cycle — see <a href="#correction-praise-trap">The correction-then-praise disobedience loop</a>. Constantly repeating the dog's name, saying "heel," or handing out treats on every correct step teaches the same game: the dog only pays attention when a cue is actively being fired at them, or worse, they learn to beg for the next prompt instead of relaxing into position. Let calm heel, steady position, and routine obedience pass in silence; the earned access — the walk continuing, the <a href="#sniff-breaks">sniff break</a>, the release — is the payoff. See <a href="#access">Access training</a>, <a href="#baseline-expectation">The baseline expectation</a>, <a href="#expectation-of-excellence">Expectation of excellence</a>, and <a href="#breed-temperament">breed temperament</a>.</p>
        <p>Do not reward <strong>demanding paw</strong> — forceful repeated pawing for attention. Become a rock: look away, fold arms, withhold engagement until the body settles. See <a href="#symptom-glossary">Symptom glossary</a>.</p>
      </div>

      <div className="callout">
        <strong>🌟 The ultimate reward</strong>
        <p>Remember: the treat is just the beginning. The real reward for a "Wait" at the door is the freedom of the backyard — see <a href="#front-door">It starts at the front door</a>. The reward for a "Heel" is the continuation of the walk. Use the environment as your greatest motivator — the core of <a href="#access">Access training</a>.</p>
      </div>
      </div>
    </section>
  );
}
