import { start as opening } from './opening/boot';
import { mount as review } from './opening/debug';
import { start as counter } from './components/counter';
import { start as film } from './components/film';
import { start as street } from './components/street';

film();
if (/[?&]debug\b/.test(location.search)) review();
opening().then(() => { counter(); return street(); }).catch(e => console.error(e)); // the still pictures stay if this fails

// the awning with the links comes down once the mural is out of view
const awning = document.getElementById('awning')!;
new IntersectionObserver(([e]) => awning.toggleAttribute('data-down', !e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: '-80px 0px 0px' }).observe(document.getElementById('hero')!);
