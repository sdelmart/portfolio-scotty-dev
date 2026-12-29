// Page de Pavillon 9 : accroche, son, lampe torche, cassettes, curseur 1961/1994, plan du bruit,
// marche jusqu'à la porte 9 et téléchargements.
(() => {
    const TAPES = {
        // Chaque ligne : [début en secondes, français, anglais, 1 si c'est un bruit]
        elise: {
            title: ["Cassette d'Élise n° 4", "Élise's tape No. 4"],
            lines: [
                [0.9, "Cassette quatre. Le 2 octobre, dix heures du soir, à peu près. Je suis dedans.", "Tape four. October second, ten at night, give or take. I'm inside.", 0],
                [9.48, "La porte du sas a claqué derrière moi. Je te jure, j'ai failli faire demi-tour.", "The airlock door slammed behind me. I swear, I almost turned back.", 0],
                [17.42, "Au guichet, il y a le registre des entrées. Mai 61.", "At the front desk there's the admissions register. May '61.", 0],
                [24.28, "À côté de presque tous les numéros du Pavillon 9, quelqu'un a écrit « décédé » à l'encre rouge.", "Next to almost every Ward 9 number, someone's written \"died\" in red ink.", 0],
                [34.34, "Sauf un. 9-14. Lucien Garnier. Ni sortie, ni décès. Rien.", "Except one. 9-14. Lucien Garnier. No discharge, no death. Nothing.", 0],
                [44.06, "Je vais essayer les archives, puis les dortoirs. Le Pavillon 9 est forcément au bout.", "I'm going to try the archives, then the dormitories. Ward 9 has to be at the end.", 0]
            ]
        },
        vasseur: {
            title: ["Dictaphone du Dr Vasseur", "Dr Vasseur's dictaphone"],
            lines: [
                [0.9, "Le soignant parfait n'entend que ce qu'on lui apprend à entendre, point.", "The perfect caregiver hears only what he is taught to hear, full stop.", 0],
                [7.81, "Le sujet 9-14 est très prometteur. Depuis l'occlusion, il localise une clé tombée à quinze mètres.", "Subject 9-14 is most promising. Since the occlusion, he locates a key dropped fifteen metres away.", 0],
                [18.12, "Il se tourne vers une lampe qu'on allume dans son dos : il la sent sur sa peau, point.", "He turns toward a lamp lit behind his back: he feels it on his skin, full stop.", 0],
                [26.13, "Il ne voit plus rien. Il n'en a plus besoin.", "He sees nothing now. He has no need to.", 0],
                [30.68, "Au loin, deux coups de sonnette de comptoir", "Far away, two rings of a counter bell", 1],
                [32.28, "(plus bas, hors micro) Pas maintenant. Ramenez-le.", "(lower, off-mic) Not now. Bring him back.", 0]
            ]
        },
        marthe: {
            title: ["Cassette de Sœur Marthe", "Sister Marthe's tape"],
            lines: [
                [0.9, "Sœur Marthe Ferrand. 14 avril 1979. Demain, on ferme.", "Sister Marthe Ferrand. 14 April 1979. Tomorrow, we close.", 0],
                [10.71, "Célestin. Barthélemy. Lucien. Je n'ai plus le droit de les appeler par leur numéro.", "Célestin. Barthélemy. Lucien. I no longer have the right to call them by number.", 0],
                [19.88, "Le jour où le docteur lui a fermé les yeux, Lucien m'a demandé si j'avais éteint.", "The day the doctor closed his eyes for good, Lucien asked me if I had put out the light.", 0],
                [27.16, "J'ai répondu oui.", "I said yes.", 0],
                [29.8, "Ils disent que le Pavillon 9 est vide. Il est encore en bas. La nuit, il remonte faire son lit.", "They say Ward 9 is empty. He is still down there. At night he comes up to make his bed.", 0],
                [39.69, "Si quelqu'un m'écoute : il s'appelle Lucien. Dites-lui son nom. Doucement.", "If anyone is listening: he is called Lucien. Tell him his name. Gently.", 0]
            ]
        }
    };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const english = () => document.documentElement.lang === 'en';
    const say = (fr, en) => (english() ? en : fr);
    const refreshers = [];

    // Accroche : une vidéo muette que l'on peut arrêter.
    const hero = document.querySelector('.p9-hero-video');
    const motion = document.querySelector('.p9-motion');
    const labelMotion = () => {
        const stopped = hero.paused;
        motion.textContent = stopped ? say(motion.dataset.onFr, motion.dataset.onEn) : say(motion.dataset.fr, motion.dataset.en);
    };
    motion.addEventListener('click', () => (hero.paused ? hero.play() : hero.pause()));
    hero.addEventListener('play', labelMotion);
    hero.addEventListener('pause', labelMotion);
    refreshers.push(labelMotion);
    if (!reduced) {
        hero.play().catch(labelMotion);
    }

    // Son : coupé au départ, chargé seulement si le visiteur l'active. Une ambiance par lieu.
    const SOUNDS = '../assets/audio/pavillon9/';
    const LEVEL = { rain: 0.5, wind: 0.5, hum: 0.42, evening: 0.42, ward: 0.5 };
    const soundButton = document.querySelector('.p9-sound');
    const loops = {};
    const buffers = {};
    let context = null;
    let master = null;
    let place = 'rain';
    let soundOn = false;
    let listening = false;
    const load = (name) => (buffers[name] ??= fetch(`${SOUNDS}${name}.mp3`).then((response) => response.arrayBuffer()).then((data) => context.decodeAudioData(data)));
    const goTo = (name) => {
        place = name;
        if (!soundOn) {
            return;
        }
        load(name).then((buffer) => {
            if (!loops[name]) {
                const source = context.createBufferSource();
                const gain = context.createGain();
                source.buffer = buffer;
                source.loop = true;
                // Les bords d'un mp3 contiennent un silence : la boucle reste à l'intérieur.
                source.loopStart = 0.06;
                source.loopEnd = buffer.duration - 0.06;
                gain.gain.value = 0;
                source.connect(gain).connect(master);
                source.start();
                loops[name] = gain;
            }
            Object.entries(loops).forEach(([key, gain]) => gain.gain.setTargetAtTime(key === place ? LEVEL[key] * (listening ? 0.25 : 1) : 0, context.currentTime, 0.7));
        }).catch(() => {});
    };
    const hear = (name, volume = 0.6, delay = 0) => {
        if (!soundOn) {
            return;
        }
        load(name).then((buffer) => {
            const source = context.createBufferSource();
            const gain = context.createGain();
            source.buffer = buffer;
            gain.gain.value = volume;
            source.connect(gain).connect(master);
            source.start(context.currentTime + delay);
        }).catch(() => {});
    };
    const labelSound = () => {
        soundButton.setAttribute('aria-pressed', String(soundOn));
        soundButton.querySelector('span').textContent = soundOn ? say('Couper le son', 'Sound off') : say('Activer le son', 'Sound on');
    };
    soundButton.addEventListener('click', () => {
        soundOn = !soundOn;
        if (soundOn && !context) {
            context = new AudioContext();
            master = context.createGain();
            master.connect(context.destination);
        }
        if (soundOn) {
            context.resume();
            master.gain.setTargetAtTime(0.7, context.currentTime, 0.3);
            hear('click', 0.5);
            goTo(place);
        } else {
            master.gain.setTargetAtTime(0, context.currentTime, 0.1);
        }
        labelSound();
    });
    document.addEventListener('visibilitychange', () => {
        if (context && soundOn) {
            document.hidden ? context.suspend() : context.resume();
        }
    });
    refreshers.push(labelSound);
    const places = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
            goTo(entry.target.dataset.ambience);
        }
    }), { rootMargin: '-49% 0px -49% 0px' });
    document.querySelector('.p9-hero').dataset.ambience = 'rain';
    document.querySelectorAll('[data-ambience]').forEach((section) => places.observe(section));
    new IntersectionObserver(([entry]) => soundButton.classList.toggle('is-small', !entry.isIntersecting)).observe(document.querySelector('.p9-hero'));

    // Cassettes : une seule à la fois, bobines qui tournent, texte qui suit la voix.
    const ICONS = { play: 'M7 4l14 8-14 8z', pause: 'M6 4h4v16H6zM14 4h4v16h-4z' };
    const REEL = '<circle r="24" fill="#d9d4c6"/><path d="M0-22v8M0 22v-8M-22 0h8M22 0h-8M-15.5-15.5l5.6 5.6M15.5 15.5l-5.6-5.6M-15.5 15.5l5.6-5.6M15.5-15.5l-5.6 5.6" stroke="#5c574c" stroke-width="4"/><circle r="11" fill="#14110d"/>';
    const CASSETTE = `<svg viewBox="0 0 440 278" aria-hidden="true"><rect x="2" y="2" width="436" height="274" rx="13" fill="#24211d"/><rect x="2" y="2" width="436" height="274" rx="13" fill="none" stroke="#4a443b" stroke-width="2"/><rect x="26" y="22" width="388" height="186" rx="7" fill="#dcd2b6"/><rect x="26" y="78" width="388" height="14" fill="#9c3a22"/><rect x="26" y="96" width="388" height="5" fill="#c98a3a"/><path d="M44 66h352" stroke="#8b8168"/><text x="46" y="58"></text><rect x="92" y="114" width="256" height="78" rx="39" fill="#17140f"/><rect x="170" y="126" width="100" height="54" rx="3" fill="#3b2a20"/><g transform="translate(133 153)"><g class="p9-reel">${REEL}</g></g><g transform="translate(307 153)"><g class="p9-reel">${REEL}</g></g><path d="M92 276l14-46h228l14 46z" fill="#2f2b25" stroke="#4a443b" stroke-width="2"/><g fill="#0c0a08"><circle cx="136" cy="256" r="7"/><circle cx="304" cy="256" r="7"/><circle cx="192" cy="250" r="5"/><circle cx="248" cy="250" r="5"/></g><g fill="#55503f"><circle cx="16" cy="16" r="5"/><circle cx="424" cy="16" r="5"/><circle cx="16" cy="262" r="5"/><circle cx="424" cy="262" r="5"/></g></svg>`;
    const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
    const players = [];
    document.querySelectorAll('.p9-tape').forEach((box) => {
        const tape = TAPES[box.dataset.tape];
        const audio = new Audio();
        audio.preload = 'none';
        audio.src = `../assets/audio/pavillon9-${box.dataset.tape}.mp3`;
        players.push(audio);
        box.innerHTML = `<div class="p9-cassette">${CASSETTE}</div><div class="p9-tape-foot"><button class="p9-play" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg></button><div class="p9-tape-bar"><span></span></div><span class="p9-tape-time"></span></div><p class="p9-tape-line"></p><details><summary></summary><div></div></details>`;
        const [shell, button, icon, time, bar, line, summary, full] = ['.p9-cassette', '.p9-play', '.p9-play path', '.p9-tape-time', '.p9-tape-bar span', '.p9-tape-line', 'summary', 'details div'].map((selector) => box.querySelector(selector));
        const text = (entry) => (entry[3] ? `[${say(entry[1], entry[2])}]` : say(entry[1], entry[2]));
        const show = () => {
            const now = audio.currentTime;
            const entry = tape.lines.filter((item) => item[0] <= now + 0.05).pop() ?? tape.lines[0];
            const content = text(entry);
            if (line.textContent !== content) {
                line.textContent = content;
            }
            time.textContent = clock(now);
            bar.style.transform = `scaleX(${audio.duration ? now / audio.duration : 0})`;
        };
        const refresh = () => {
            // La traduction du site réécrit l'étiquette : on la relit à chaque fois.
            box.querySelector('.p9-cassette text').textContent = say(...tape.title);
            icon.setAttribute('d', audio.paused ? ICONS.play : ICONS.pause);
            box.classList.toggle('is-playing', !audio.paused);
            button.setAttribute('aria-label', `${audio.paused ? say('Écouter', 'Play') : say('Pause', 'Pause')} : ${say(...tape.title)}`);
            summary.textContent = say('Lire toute la cassette', 'Read the whole tape');
            full.replaceChildren(...tape.lines.map((entry) => {
                const paragraph = document.createElement('p');
                paragraph.textContent = text(entry);
                return paragraph;
            }));
            show();
            listening = players.some((player) => !player.paused);
            goTo(place);
        };
        const toggle = () => (audio.paused ? audio.play() : audio.pause());
        button.addEventListener('click', toggle);
        shell.addEventListener('click', toggle);
        audio.addEventListener('play', () => {
            players.forEach((other) => other !== audio && other.pause());
            document.getElementById('p9-video').pause();
            refresh();
        });
        audio.addEventListener('pause', refresh);
        audio.addEventListener('timeupdate', show);
        audio.addEventListener('ended', () => { audio.currentTime = 0; });
        refreshers.push(refresh);
    });

    // Lampe torche : quatre images du même couloir. Lucien n'avance que lorsqu'on ne l'éclaire pas.
    const torch = document.querySelector('.p9-torch-view');
    const torchLine = torch.querySelector('.p9-torch-line');
    const again = torch.querySelector('.p9-torch-again');
    const stages = [...torch.querySelectorAll('.p9-torch-light i')];
    const TORCH_LINES = [
        ['Déplacez la lumière. Regardez au fond du couloir.', 'Move the light. Look down the corridor.'],
        ["Il y a quelqu'un.", 'Someone is there.'],
        ["Il s'est rapproché.", 'He has come closer.'],
        ['Il sent la chaleur de la lampe sur sa peau.', 'He feels the heat of the torch on his skin.'],
        ['Plus de piles.', 'Out of batteries.'],
    ];
    const beam = { x: 0.2, y: 0.46, stage: 0, seen: 0, touched: false, off: false, last: 0, visible: false };
    let torchText = 0;
    const tellTorch = (index) => {
        torchText = index;
        torchLine.textContent = say(...TORCH_LINES[index]);
    };
    const showStage = () => stages.forEach((image, index) => image.classList.toggle('is-shown', index === beam.stage));
    const aim = (x, y) => {
        beam.x = Math.min(Math.max(x, 0), 1);
        beam.y = Math.min(Math.max(y, 0), 1);
    };
    const switchOff = () => {
        beam.off = true;
        hear('click', 0.6);
        torch.classList.add('is-off');
        tellTorch(4);
        again.hidden = false;
        hear('breath', 0.5, 0.9);
    };
    again.addEventListener('click', () => {
        Object.assign(beam, { stage: 0, seen: 0, off: false, touched: true });
        aim(0.2, 0.46);
        torch.classList.remove('is-off');
        again.hidden = true;
        torch.focus({ preventScroll: true });
        hear('click', 0.6);
        tellTorch(0);
        showStage();
    });
    const lightTorch = (now) => {
        if (!beam.visible) {
            return;
        }
        requestAnimationFrame(lightTorch);
        const step = Math.min(now - beam.last, 100);
        beam.last = now;
        if (!beam.touched && !reduced) {
            aim(0.2 + 0.09 * Math.sin(now / 1500), 0.46 + 0.05 * Math.sin(now / 1100));
        }
        torch.style.setProperty('--x', `${beam.x * 100}%`);
        torch.style.setProperty('--y', `${beam.y * 100}%`);
        if (beam.off) {
            return;
        }
        // Lucien est toujours au milieu de l'image ; la distance se mesure sur le petit côté de l'écran.
        const side = Math.min(torch.clientWidth, torch.clientHeight);
        const away = Math.hypot((beam.x - 0.5) * torch.clientWidth, (beam.y - 0.5) * torch.clientHeight * 0.6) / side;
        if (away < 0.2) {
            beam.seen += step;
            if (beam.seen > 250 && torchText !== beam.stage) {
                tellTorch(beam.stage);
            }
            if (beam.stage === 3 && beam.seen > 1500) {
                switchOff();
            }
        } else if (away > 0.33 && beam.seen > 450 && beam.stage < 3) {
            beam.stage += 1;
            beam.seen = 0;
            showStage();
            hear(beam.stage % 2 ? 'step1' : 'step3', 0.35, 0.25);
            hear(beam.stage % 2 ? 'step2' : 'step4', 0.4, 0.85);
        }
    };
    const point = (event) => {
        const box = torch.getBoundingClientRect();
        beam.touched = true;
        aim((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
    };
    torch.addEventListener('pointermove', point);
    torch.addEventListener('pointerdown', point);
    torch.addEventListener('keydown', (event) => {
        const move = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.06], ArrowDown: [0, 0.06] }[event.key];
        if (move && event.target === torch) {
            event.preventDefault();
            beam.touched = true;
            aim(beam.x + move[0], beam.y + move[1]);
        }
    });
    new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !stages[0].style.backgroundImage) {
            stages.forEach((image, index) => { image.style.backgroundImage = `url(../assets/images/projets/pavillon9-lampe-${index}.webp)`; });
        }
    }, { rootMargin: '120% 0px' }).observe(torch);
    new IntersectionObserver(([entry]) => {
        const start = entry.isIntersecting && !beam.visible;
        beam.visible = entry.isIntersecting;
        if (start) {
            beam.last = performance.now();
            requestAnimationFrame(lightTorch);
        }
    }).observe(torch);
    showStage();
    refreshers.push(() => tellTorch(torchText));

    // Marche jusqu'à la porte 9 : le défilement fait avancer un plan filmé dans le jeu.
    const walk = document.querySelector('.p9-walk');
    if (!reduced) {
        const FRAMES = 96;
        const canvas = walk.querySelector('canvas');
        const brush = canvas.getContext('2d');
        const caption = walk.querySelector('.p9-caption');
        const frames = [];
        const heard = new Set();
        let shown = -1;
        const once = (key, action) => {
            if (!heard.has(key)) {
                heard.add(key);
                action();
            }
        };
        const CAPTIONS = [
            [0.4, 0.56, 'Il a entendu.', 'He heard.'],
            [0.58, 0.76, 'Si tu passes par ici…', 'If you ever come this way…'],
            [0.78, 0.97, 'ne cours pas.', "don't run."],
        ];
        const advance = () => {
            const box = walk.getBoundingClientRect();
            const share = Math.min(Math.max(-box.top / (box.height - innerHeight), 0), 1);
            let index = Math.round(share * (FRAMES - 1));
            // Image pas encore arrivée : la plus proche avant elle.
            while (index > 0 && !frames[index]?.complete) {
                index -= 1;
            }
            if (index !== shown && frames[index]?.naturalWidth) {
                brush.drawImage(frames[index], 0, 0, canvas.width, canvas.height);
                shown = index;
            }
            const line = CAPTIONS.find((item) => share >= item[0] && share < item[1]);
            const content = line ? say(line[2], line[3]) : '';
            if (caption.dataset.text !== content) {
                caption.dataset.text = content;
                caption.replaceChildren();
                if (content) {
                    const name = document.createElement('b');
                    name.textContent = 'Élise';
                    caption.append(name, ` : ${content}`);
                }
            }
            if (share > 0.4 && share < 0.6) {
                once('voice', () => hear('voice', 0.8));
            }
            if (share > 0.6 && share < 0.7) {
                once('click', () => hear('click', 0.5));
            }
            if (share > 0.72) {
                once('breath', () => hear('breath', 0.5));
            }
            if (share === 0) {
                heard.clear();
            }
        };
        new IntersectionObserver(([entry], observer) => {
            if (entry.isIntersecting) {
                observer.disconnect();
                for (let i = 0; i < FRAMES; i += 1) {
                    const image = new Image();
                    image.decoding = 'async';
                    image.addEventListener('load', advance);
                    image.src = `../assets/images/projets/pavillon9-marche/${String(i).padStart(3, '0')}.webp`;
                    frames.push(image);
                }
            }
        }, { rootMargin: '200% 0px' }).observe(walk);
        addEventListener('scroll', advance, { passive: true });
        refreshers.push(advance);
    }

    // Curseur 1961 / 1994.
    const compare = document.querySelector('.p9-compare');
    const cut = compare.querySelector('input');
    cut.addEventListener('input', () => compare.style.setProperty('--cut', `${cut.value}%`));

    // Schéma du bruit : mêmes rayons que dans le jeu, 30 unités par mètre, porte fermée × 0,6.
    const noise = document.querySelector('.p9-noise');
    const distance = document.getElementById('p9-distance');
    const door = document.getElementById('p9-porte');
    const verdict = noise.querySelector('.p9-verdict');
    const gestures = [...noise.querySelectorAll('.p9-gestures button')];
    const metres = (value) => value.toLocaleString(english() ? 'en' : 'fr', { maximumFractionDigits: 1 }) + ' m';
    const GESTURE_SOUNDS = {
        crouch: [['step1', 0.12, 0], ['step3', 0.12, 1.1]],
        walk: [['step1', 0.4, 0], ['step2', 0.4, 0.5], ['step3', 0.4, 1], ['step4', 0.4, 1.5]],
        run: [['step1', 0.8, 0], ['step2', 0.8, 0.38], ['step3', 0.8, 0.76], ['step4', 0.8, 1.14], ['step1', 0.8, 1.52]],
        door: [['door', 0.6, 0]],
        bottle: [['bottle', 0.6, 0.25]],
    };
    const listen = () => {
        const gesture = gestures.find((button) => button.getAttribute('aria-pressed') === 'true');
        const reach = Number(gesture.dataset.radius) * (door.checked ? 0.6 : 1);
        const away = Number(distance.value);
        const heard = away < reach;
        noise.classList.toggle('is-heard', heard);
        noise.classList.toggle('is-closed', door.checked);
        noise.querySelectorAll('.p9-reach, .p9-waves circle').forEach((circle) => circle.setAttribute('r', reach * 30));
        noise.querySelector('.p9-him').setAttribute('transform', `translate(${90 + away * 30} 150)`);
        const facts = say(`Le bruit porte à ${metres(reach)}, Lucien est à ${metres(away)}. `, `The noise carries ${metres(reach)}, Lucien is ${metres(away)} away. `);
        let outcome = say("Il n'a rien entendu.", 'He heard nothing.');
        if (heard && 'lure' in gesture.dataset) {
            outcome = say("Il va voir où la bouteille s'est brisée. Partez de l'autre côté.", 'He goes to where the bottle broke. Leave the other way.');
        } else if (heard) {
            outcome = away < reach * 0.6 ? say('Il vient vers vous.', 'He is coming towards you.') : say('Il penche la tête. Ne bougez plus.', 'He tilts his head. Stop moving.');
        }
        verdict.textContent = facts + outcome;
        distance.setAttribute('aria-valuetext', metres(away));
    };
    gestures.forEach((button) => button.addEventListener('click', () => {
        gestures.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
        listen();
        (GESTURE_SOUNDS[button.dataset.sound] ?? []).forEach(([name, volume, delay]) => hear(name, volume, delay));
    }));
    distance.addEventListener('input', listen);
    door.addEventListener('change', listen);
    refreshers.push(listen);
    const plan = noise.querySelector('.p9-plan');
    const drag = (event) => {
        if (event.type === 'pointerdown' || event.buttons) {
            const box = plan.getBoundingClientRect();
            distance.value = ((event.clientX - box.left) / box.width) * 30 - 3;
            listen();
        }
    };
    plan.addEventListener('pointerdown', drag);
    plan.addEventListener('pointermove', drag);

    // Le système du visiteur passe en premier.
    const agent = navigator.userAgent;
    const system = /Android/.test(agent) ? 'android' : /Windows/.test(agent) ? 'windows' : /Macintosh/.test(agent) ? 'macos' : /Linux/.test(agent) ? 'linux' : '';
    const mine = document.querySelector(`.p9-platform[data-os="${system}"]`);
    mine?.parentElement.prepend(mine);

    // Téléchargement : dernière version « pavillon9-v… » publiée sur le dépôt public du portfolio.
    // Rien de publié : boutons en attente. GitHub injoignable : les liens de la page restent.
    const soon = document.querySelector('.p9-soon');
    let release;
    const showRelease = () => {
        if (release === undefined) {
            return;
        }
        const files = release?.assets.map((asset) => asset.name) ?? [];
        soon.hidden = [...document.querySelectorAll('.p9-button[data-file]')].every((link) => files.includes(link.dataset.file));
        soon.textContent = files.length ? say('Les versions en gris arrivent très bientôt.', 'Greyed-out versions are coming very soon.') : say('Le téléchargement ouvre très bientôt.', 'Downloads open very soon.');
        document.querySelectorAll('[data-file]').forEach((link) => {
            const file = release?.assets.find((asset) => asset.name === link.dataset.file);
            link.toggleAttribute('aria-disabled', !file);
            if (!file) {
                link.removeAttribute('href');
                return;
            }
            link.href = file.browser_download_url;
            const size = document.querySelector(`[data-size="${link.dataset.file}"]`);
            if (size) {
                size.textContent = size.textContent.replace(/\d+ (Mo|MB)/, `${Math.round(file.size / 1048576)} $1`);
            }
        });
        if (release) {
            const line = document.querySelector('[data-release]');
            line.textContent = line.textContent.replace(/version [\d.]*\d/, `version ${release.tag_name.replace('pavillon9-v', '')}`);
        }
    };
    refreshers.push(showRelease);
    fetch('https://api.github.com/repos/sdelmart/portfolio-scotty-dev/releases?per_page=30')
        .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
        .then((releases) => {
            release = releases.find((item) => item.tag_name.startsWith('pavillon9-v') && item.assets.length > 0) ?? null;
            showRelease();
        })
        .catch(() => {});

    // Bande-annonce sous-titrée dans la langue du site.
    const video = document.getElementById('p9-video');
    video.addEventListener('play', () => players.forEach((audio) => audio.pause()));
    refreshers.push(() => {
        const source = english() ? video.dataset.srcEn : video.dataset.srcFr;
        if (video.getAttribute('src') !== source) {
            video.setAttribute('src', source);
        }
        document.querySelectorAll('[data-label-fr]').forEach((element) => {
            element.setAttribute('aria-label', say(element.dataset.labelFr, element.dataset.labelEn));
        });
    });

    const refreshAll = () => refreshers.forEach((refresh) => refresh());
    refreshAll();
    new MutationObserver(refreshAll).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
