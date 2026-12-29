// Page de Pavillon 9 : vidéo d'accroche, cassettes, curseur 1961/1994 et schéma du bruit.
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

    // Cassettes : une seule à la fois, texte qui suit la voix.
    const ICONS = { play: 'M7 4l14 8-14 8z', pause: 'M6 4h4v16H6zM14 4h4v16h-4z' };
    const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
    const players = [];
    document.querySelectorAll('.p9-tape').forEach((box) => {
        const tape = TAPES[box.dataset.tape];
        const audio = new Audio();
        audio.preload = 'none';
        audio.src = `../assets/audio/pavillon9-${box.dataset.tape}.mp3`;
        players.push(audio);
        box.innerHTML = '<div class="p9-tape-head"><button class="p9-play" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg></button><span class="p9-tape-title"></span><span class="p9-tape-time"></span></div><div class="p9-tape-bar"><span></span></div><p class="p9-tape-line"></p><details><summary></summary><div></div></details>';
        const [button, icon, title, time, bar, line, summary, full] = ['.p9-play', '.p9-play path', '.p9-tape-title', '.p9-tape-time', '.p9-tape-bar span', '.p9-tape-line', 'summary', 'details div'].map((selector) => box.querySelector(selector));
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
            title.textContent = say(...tape.title);
            icon.setAttribute('d', audio.paused ? ICONS.play : ICONS.pause);
            button.setAttribute('aria-label', `${audio.paused ? say('Écouter', 'Play') : say('Pause', 'Pause')} : ${title.textContent}`);
            summary.textContent = say('Lire toute la cassette', 'Read the whole tape');
            full.replaceChildren(...tape.lines.map((entry) => {
                const paragraph = document.createElement('p');
                paragraph.textContent = text(entry);
                return paragraph;
            }));
            show();
        };
        button.addEventListener('click', () => (audio.paused ? audio.play() : audio.pause()));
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
