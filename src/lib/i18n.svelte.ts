// Two languages: Portuguese (default) and English. Order of choice:
// a language the visitor picked before > the browser/OS language > Portuguese.

export type Lang = 'pt' | 'en';
export const LANGS: { id: Lang; label: string; name: string }[] = [
	{ id: 'pt', label: 'PT', name: 'Português' },
	{ id: 'en', label: 'EN', name: 'English' }
];

export const i18n = $state({ lang: 'pt' as Lang });

const STORAGE_KEY = 'lang';

export function detectLang(): Lang {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved === 'pt' || saved === 'en') return saved;
	} catch {
		/* storage blocked: fall through */
	}
	for (const l of navigator.languages ?? [navigator.language]) {
		const code = l.toLowerCase().slice(0, 2);
		if (code === 'pt') return 'pt';
		if (code === 'en') return 'en';
	}
	return 'pt';
}

export function setLang(lang: Lang, remember = true) {
	i18n.lang = lang;
	document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en-US';
	document.title = t('pageTitle');
	if (remember) {
		try {
			localStorage.setItem(STORAGE_KEY, lang);
		} catch {
			/* ignore */
		}
	}
}

/** Number in the current language: 294,8 in Portuguese, 294.8 in English. */
export function fmt(v: number, digits = 1) {
	return v.toLocaleString(i18n.lang === 'pt' ? 'pt-BR' : 'en-US', {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	});
}
export const fmtInt = (v: number) => v.toLocaleString(i18n.lang === 'pt' ? 'pt-BR' : 'en-US');
export const fmtPct = (v: number) => `${v > 0 ? '+' : ''}${fmt(v, 1)}%`;

const pt = {
	pageTitle: "CS2 no Linux: benchmark de compositores Wayland",
	brand: "CS2 · Compositores Wayland",
	language: 'Idioma',
	compositors: 'Compositores',
	maps: 'Mapas',
	higher: 'maior é melhor',
	lower: 'menor é melhor',
	h1: "Counter-Strike 2 no Linux: KDE Plasma vs COSMIC vs Umbriel vs niri vs GNOME",
	lede: "O mesmo benchmark do CS2 em três mapas (Dust II, Ancient e Mirage), rodando em cinco compositores Wayland, na mesma máquina e com as mesmas configurações de jogo e de tela. Os números vêm do relatório de desempenho VProf, embutido no CS2.",
	method: 'Com vários mapas selecionados, o resultado de cada compositor é a média dos mapas, cada um com o mesmo peso. Execuções repetidas no mesmo mapa viram uma média antes disso.',
	summary: 'Resumo',
	summary1: "<strong>O GNOME tem o maior FPS médio:</strong> 6,6% acima do Umbriel, o próximo, e à frente no Ancient e no Mirage. Mas variou muito no Ancient e foi testado por último.",
	summary2: "<strong>O Umbriel é o mais estável:</strong> tem o melhor 1% low no geral e no Dust II, com o GNOME logo atrás.",
	summary3: "<strong>KDE Plasma e COSMIC empatam:</strong> ficam a 1,1% um do outro no FPS médio e praticamente iguais no 1% low, os menores do teste.",
	summary4: "<strong>O niri tem o menor FPS médio, mas é estável:</strong> é o terceiro no 1% low e teve o melhor 1% low no Mirage.",
	avgFps: 'FPS médio',
	vsBest: 'vs. a melhor média',
	best: 'melhor',
	p1Fps: 'FPS 1% low',
	ftAvgP99: 'Tempo de quadro médio / P99',
	runsDuration: 'Execuções · duração total',

	navFps: 'FPS',
	navMaps: 'Por mapa',
	navFrametime: 'Tempo de quadro',
	navBreakdown: 'Detalhes',
	navConclusion: 'Conclusão',
	navSystem: 'Sistema',
	navRaw: 'Dados',

	fpsTitle: 'Taxa de quadros',
	fpsSub: 'O 1% low é o FPS durante o 1% de quadros mais lentos, por isso mostra os travamentos.',
	avgFpsTitle: 'FPS médio',
	p1Title: 'FPS 1% low',
	perMapTitle: 'Resultados por mapa',
	perMapSub: 'A mesma comparação em cada mapa separadamente. Os mapas exigem quantidades diferentes do computador, então compare os compositores dentro de um mesmo mapa, e não um mapa com o outro.',
	frameTimeTitle: 'Tempo de quadro',
	frameTimeSub: 'Quanto tempo cada quadro leva, em milissegundos (FrameTotal, todos os quadros). O P99 é o tempo que 99% dos quadros não ultrapassam, ou seja, mostra o 1% mais lento.',
	ftAvgTitle: 'Tempo médio de quadro',
	ftP99Title: 'Tempo de quadro P99',
	spikesTitle: 'Pior quadro de cada segundo',
	spikesSub: 'Em cada segundo do teste, o VProf registra o quadro mais lento. O segundo típico (mediana) mostra o engasgo comum; os piores segundos (percentil 95) mostram os picos que você sente como travamento.',
	typical: 'Segundo típico (mediana)',
	typicalDesc: 'O quadro mais lento de um segundo comum do teste.',
	worst: 'Piores segundos (P95)',
	worstDesc: 'O quadro mais lento nos 5% piores segundos: os picos que você sente.',
	breakdownTitle: 'Para onde vai o tempo do quadro',
	breakdownSub: 'O CS2 mede quanto tempo leva cada parte de um quadro. No grupo <strong>renderização e exibição</strong> o compositor pode fazer diferença. O grupo <strong>lógica do jogo</strong> é o trabalho do próprio jogo, que quase não muda entre compositores. As partes ficam umas dentro das outras, então não somam o tempo total. Passe o mouse sobre uma barra para ver os detalhes.',
	statAvg: 'Média',
	statP99: '1% mais lento (P99)',
	groupRender: 'Renderização e exibição',
	groupLogic: 'Lógica do jogo',
	notShown: 'Fora do gráfico: <code>LowLatencySleep</code>, o tempo que o NVIDIA Reflex espera de propósito para ler seus comandos o mais tarde possível. Não é trabalho perdido, então "menor é melhor" não vale para ele; os valores estão nos dados brutos. Os relatórios do Mirage não trazem <code>Server Animation</code> nem <code>UserCommands</code>, então essas duas partes usam a média dos mapas que as registram e somem quando só o Mirage está selecionado.',

	conclusionTitle: 'Conclusão',
	conclusionSub: 'Vencedores por categoria entre os compositores selecionados acima. Resultados a menos de 1% um do outro contam como empate.',
	tie: 'empate',
	catAvgFps: 'Maior FPS médio',
	catP1: 'Mais estável (1% low)',
	catFtAvg: 'Quadros mais rápidos (média)',
	catP99: 'Quadros lentos mais curtos (P99)',
	catSpikes: 'Menores picos (piores segundos)',
	catPresent: 'Entrega mais rápida para a tela',
	pickTwo: 'Selecione pelo menos dois compositores para comparar.',
	verdict: 'Veredito',
	verdict1: "<strong>No FPS médio, o GNOME lidera.</strong> Na média dos três mapas, tem 318,3, 6,6% acima do Umbriel (298,6), e o menor tempo médio de quadro (3,17 ms). No Mirage, as duas execuções dele (292,2 e 294,8) superam a melhor de qualquer outro (282,9); no Dust II, empata com o Umbriel (352,3 e 351,8). Mas no Ancient suas duas execuções tiveram 341,9 e 276,5, uma diferença de 24%, bem maior que a de qualquer outro. Sem a mais rápida, o GNOME ainda ficaria na frente, com 307,4 (3% acima do Umbriel).",
	verdict2: "<strong>O Umbriel é o mais estável.</strong> Tem o melhor 1% low no geral (142,0, contra 139,3 do GNOME e 131,6 do niri), os quadros lentos mais curtos (P99 de 7,37 ms) e a entrega mais rápida para a tela (0,12 ms). No Dust II, tem o melhor 1% low com folga (171,4, contra 161,0 do GNOME). No Ancient, o GNOME fica por pouco à frente (107,1 contra 105,0) e, no Mirage, o niri (155,5).",
	verdict3: "<strong>O niri troca FPS médio por estabilidade.</strong> Tem o menor FPS médio (278,4, 6,8% abaixo do Umbriel), com a maior diferença no Dust II, onde fica 7% a 11% atrás dos outros (314,3 contra 339,0 a 352,3). Mesmo assim, é o terceiro no 1% low (131,6), à frente de KDE e COSMIC, e no Mirage teve o melhor 1% low (155,5) e os quadros lentos mais curtos.",
	verdict4: "<strong>KDE Plasma e COSMIC empatam.</strong> Ficam a 1,1% um do outro no FPS médio (293,6 e 290,4) e praticamente iguais no 1% low (122,9 e 123,1), os menores do teste. O KDE é o mais irregular: seu 1% low foi de 127,9 a 163,8 no Dust II e de 106,5 a 155,9 no Mirage.",
	verdict5: "<strong>O resultado do GNOME pede confirmação.</strong> Ele foi testado por último, perto do meio-dia de 15/12. Nenhum pacote, versão do CS2 ou perfil de energia mudou entre as rodadas, mas condições como programas abertos e temperatura não foram controladas. Execuções repetidas do mesmo compositor também variaram até 7% (Umbriel no Mirage: 264,4 e 282,9). Uma nova rodada de outro compositor no mesmo horário mostraria se a vantagem é do GNOME ou das condições do teste.",
	limits: "Limites: só o CS2, com duas execuções por compositor em cada mapa. Com essas configurações, o jogo é limitado pelo processador, não pela placa de vídeo.",

	systemTitle: 'Sistema de teste',
	hwTitle: 'Hardware e software',
	cpu: 'Processador',
	gpu: 'Placa de vídeo',
	gpuDriver: 'Driver de vídeo',
	ram: 'Memória',
	displays: 'Monitores',
	displaysVal: "Samsung 2560×1440 a 240 Hz (jogo) + AOC 1920×1080 a 75 Hz, iguais em todos os compositores",
	os: 'Sistema',
	session: 'Sessão',
	compositorsRow: 'Compositores',
	launchOptions: 'Opções de inicialização',
	none: 'Nenhuma',
	cpuVal: 'AMD Ryzen 7 9800X3D (8 núcleos / 16 threads)',
	gameSettings: 'Configurações do jogo',
	game: 'Jogo',
	gameVal: 'Counter-Strike 2 (nativo para Linux, Vulkan)',
	resolution: 'Resolução',
	displayMode: 'Modo de exibição',
	displayModeVal: 'Tela cheia em janela (sem bordas)',
	vsync: 'Sincronização vertical',
	reflex: 'NVIDIA Reflex',
	maxFps: 'Máximo de FPS no jogo',
	uncapped: '0 (sem limite)',
	contrast: 'Aumentar contraste dos jogadores',
	aa: 'Antisserrilhado',
	shadows: 'Qualidade global das sombras',
	dynShadows: 'Sombras dinâmicas',
	modelDetail: 'Detalhe dos modelos e texturas',
	texFilter: 'Filtragem das texturas',
	shaderDetail: 'Detalhe dos sombreadores',
	particles: 'Detalhe das partículas',
	ao: 'Oclusão de ambiente',
	pom: 'Mapeamento de oclusão de paralaxe',
	hdr: 'High Dynamic Range',
	fsr: 'FidelityFX Super Resolution',
	on: 'Ativado',
	off: 'Desativado',
	high: 'Alto',
	medium: 'Médio',
	all: 'Todas',
	quality: 'Qualidade',
	aniso4: 'Anisotrópico 4x',
	fsrOff: 'Desativado (maior qualidade)',
	shotVideo: 'Configurações avançadas de vídeo',
	shotPacing: 'Ritmo dos quadros',

	rawTitle: 'Dados brutos',
	everyRun: 'Todas as execuções',
	combinedSummary: 'Resumo combinado (mapas selecionados)',
	perScope: 'Tempo por parte, combinado (ms, todos os quadros)',
	file: 'Arquivo',
	compositor: 'Compositor',
	map: 'Mapa',
	seconds: 'Segundos',
	frames: 'Quadros',
	scope: 'Parte',
	avg: 'Média',
	ftAvgP99ms: 'Tempo de quadro médio / P99 (ms)',
	worstPerSecond: 'Pior quadro por segundo, mediana / P95 (ms)',
	runs: 'Execuções',
	framesAnalysed: 'Quadros analisados',
	framesExcluded: 'Quadros excluídos',
	durationS: 'Duração (s)',
	rawNote: 'Os relatórios VProf originais estão em <code>results/&lt;mapa&gt;/</code> no repositório.',
	footer: 'Dados: relatório de desempenho VProf do CS2. Gráficos em SVG, sem bibliotecas de gráficos.',
	source: 'Código e dados no GitHub',
	noRun: 'Nenhuma execução para os compositores selecionados.',
	value: 'Valor',
	vsBestShort: 'vs. melhor'
};

type Dict = typeof pt;

const en: Dict = {
	pageTitle: "CS2 on Linux: Wayland compositor benchmark",
	brand: "CS2 · Wayland compositors",
	language: 'Language',
	compositors: 'Compositors',
	maps: 'Maps',
	higher: 'higher is better',
	lower: 'lower is better',
	h1: "Counter-Strike 2 on Linux: KDE Plasma vs COSMIC vs Umbriel vs niri vs GNOME",
	lede: "The same CS2 benchmark on three maps (Dust II, Ancient and Mirage), run under five Wayland compositors on the same machine with the same game and display settings. Numbers come from CS2's built-in VProf performance report.",
	method: "With several maps selected, each compositor's result is the average of its map results, each map counting equally. Repeat runs on a map are averaged first.",
	summary: 'Summary',
	summary1: "<strong>GNOME has the highest average FPS:</strong> 6.6% above Umbriel, the next one, and ahead on Ancient and Mirage. But it varied a lot on Ancient and was tested last.",
	summary2: "<strong>Umbriel is the steadiest:</strong> best 1% lows overall and on Dust II, with GNOME close behind.",
	summary3: "<strong>KDE Plasma and COSMIC tie:</strong> 1.1% apart on average FPS and practically equal on 1% lows, the lowest in the test.",
	summary4: "<strong>niri has the lowest average FPS but is steady:</strong> third on 1% lows, and the best 1% low on Mirage.",
	avgFps: 'avg FPS',
	vsBest: 'vs best avg',
	best: 'best',
	p1Fps: '1% low FPS',
	ftAvgP99: 'Avg / P99 frame time',
	runsDuration: 'Runs · total duration',

	navFps: 'FPS',
	navMaps: 'Per map',
	navFrametime: 'Frame time',
	navBreakdown: 'Breakdown',
	navConclusion: 'Conclusion',
	navSystem: 'System',
	navRaw: 'Data',

	fpsTitle: 'Frame rate',
	fpsSub: '1% low is the FPS during the slowest 1% of frames, so it shows stutter.',
	avgFpsTitle: 'Average FPS',
	p1Title: '1% low FPS',
	perMapTitle: 'Results per map',
	perMapSub: 'The same comparison on each map separately. The maps differ in how heavy they are, so compare compositors within a map rather than maps with each other.',
	frameTimeTitle: 'Frame time',
	frameTimeSub: 'How long each frame takes, in milliseconds (FrameTotal, all frames). P99 is the time that 99% of frames beat: the slow 1%.',
	ftAvgTitle: 'Average frame time',
	ftP99Title: '99th percentile frame time',
	spikesTitle: 'Worst frame in each second',
	spikesSub: 'For every second of the run, VProf records the slowest frame. A typical second (median) shows the usual hitch; the worst seconds (95th percentile) show the biggest spikes you would feel as stutter.',
	typical: 'Typical second (median)',
	typicalDesc: 'The slowest frame in an ordinary second of the run.',
	worst: 'Worst seconds (P95)',
	worstDesc: 'The slowest frame in the worst 5% of seconds: the spikes you feel.',
	breakdownTitle: 'Where the frame time goes',
	breakdownSub: "CS2 measures how long each part of a frame takes. The <strong>rendering &amp; display</strong> group is where the compositor can make a difference. The <strong>game logic</strong> group is the game's own work, which should barely change between compositors. Parts nest inside each other, so they don't add up to the total frame time. Hover a bar for details.",
	statAvg: 'Average',
	statP99: 'Slow 1% (P99)',
	groupRender: 'Rendering & display',
	groupLogic: 'Game logic',
	notShown: 'Not shown: <code>LowLatencySleep</code>, the time NVIDIA Reflex waits on purpose so your input is read as late as possible. It isn\'t wasted work, so "lower is better" doesn\'t apply to it; its values are in the raw data. The Mirage reports don\'t include <code>Server Animation</code> or <code>UserCommands</code>, so those two are averaged over the maps that report them, and hidden when only Mirage is selected.',

	conclusionTitle: 'Conclusion',
	conclusionSub: 'Category winners among the compositors selected above. Results within 1% of each other are called a tie.',
	tie: 'tie',
	catAvgFps: 'Highest average FPS',
	catP1: 'Most stable (1% low)',
	catFtAvg: 'Fastest frames (average)',
	catP99: 'Shortest slow frames (P99)',
	catSpikes: 'Smallest spikes (worst seconds)',
	catPresent: 'Quickest hand-off to screen',
	pickTwo: 'Select at least two compositors to compare.',
	verdict: 'Verdict',
	verdict1: "<strong>On average FPS, GNOME leads.</strong> Averaged over the three maps it has 318.3, 6.6% above Umbriel (298.6), and the lowest average frame time (3.17 ms). On Mirage both its runs (292.2 and 294.8) beat the best run of any other (282.9); on Dust II it ties with Umbriel (352.3 and 351.8). But on Ancient its two runs were 341.9 and 276.5, 24% apart, far more than any other. Without the faster one, GNOME would still lead at 307.4 (3% above Umbriel).",
	verdict2: "<strong>Umbriel is the steadiest.</strong> It has the best 1% low overall (142.0, vs GNOME's 139.3 and niri's 131.6), the shortest slow frames (P99 of 7.37 ms) and the quickest hand-off to the screen (0.12 ms). On Dust II it has the best 1% low by a wide margin (171.4, vs GNOME's 161.0). On Ancient GNOME is narrowly ahead (107.1 vs 105.0), and on Mirage niri is (155.5).",
	verdict3: "<strong>niri trades average FPS for stability.</strong> It has the lowest average FPS (278.4, 6.8% below Umbriel), with the biggest gap on Dust II, where it trails the others by 7–11% (314.3 vs 339.0–352.3). Even so, it is third on 1% lows (131.6), ahead of KDE and COSMIC, and on Mirage it had the best 1% low (155.5) and the shortest slow frames.",
	verdict4: "<strong>KDE Plasma and COSMIC tie.</strong> They are 1.1% apart on average FPS (293.6 and 290.4) and practically equal on 1% lows (122.9 and 123.1), the lowest in the test. KDE is the least consistent: its 1% low ranged from 127.9 to 163.8 on Dust II and from 106.5 to 155.9 on Mirage.",
	verdict5: "<strong>GNOME's result needs confirming.</strong> It was tested last, around noon on Dec 15. No package, CS2 version or power profile changed between rounds, but conditions such as open programs and temperature were not controlled. Repeat runs of the same compositor also varied by up to 7% (Umbriel on Mirage: 264.4 and 282.9). A new round of another compositor at the same time of day would show whether the lead is GNOME's or the test conditions'.",
	limits: "Limits: CS2 only, with two runs per compositor on each map. With these settings the game is limited by the CPU rather than the GPU.",

	systemTitle: 'Test system',
	hwTitle: 'Hardware & software',
	cpu: 'CPU',
	gpu: 'GPU',
	gpuDriver: 'GPU driver',
	ram: 'RAM',
	displays: 'Displays',
	displaysVal: "Samsung 2560×1440 @ 240 Hz (game) + AOC 1920×1080 @ 75 Hz, the same in every compositor",
	os: 'OS',
	session: 'Session',
	compositorsRow: 'Compositors',
	launchOptions: 'Launch options',
	none: 'None',
	cpuVal: 'AMD Ryzen 7 9800X3D (8 cores / 16 threads)',
	gameSettings: 'Game settings',
	game: 'Game',
	gameVal: 'Counter-Strike 2 (native Linux, Vulkan)',
	resolution: 'Resolution',
	displayMode: 'Display mode',
	displayModeVal: 'Fullscreen windowed (borderless)',
	vsync: 'V-Sync',
	reflex: 'NVIDIA Reflex',
	maxFps: 'Max FPS in game',
	uncapped: '0 (uncapped)',
	contrast: 'Boost player contrast',
	aa: 'Anti-aliasing',
	shadows: 'Global shadow quality',
	dynShadows: 'Dynamic shadows',
	modelDetail: 'Model / texture detail',
	texFilter: 'Texture filtering',
	shaderDetail: 'Shader detail',
	particles: 'Particle detail',
	ao: 'Ambient occlusion',
	pom: 'Parallax occlusion mapping',
	hdr: 'High dynamic range',
	fsr: 'FidelityFX Super Resolution',
	on: 'On',
	off: 'Off',
	high: 'High',
	medium: 'Medium',
	all: 'All',
	quality: 'Quality',
	aniso4: 'Anisotropic 4x',
	fsrOff: 'Off (highest quality)',
	shotVideo: 'Advanced video settings (Portuguese in-game UI)',
	shotPacing: 'Frame pacing settings',

	rawTitle: 'Raw data',
	everyRun: 'Every run',
	combinedSummary: 'Combined summary (selected maps)',
	perScope: 'Per-scope frame time, combined (ms, all frames)',
	file: 'File',
	compositor: 'Compositor',
	map: 'Map',
	seconds: 'Seconds',
	frames: 'Frames',
	scope: 'Scope',
	avg: 'Avg',
	ftAvgP99ms: 'Frame time avg / P99 (ms)',
	worstPerSecond: 'Worst frame per second, median / P95 (ms)',
	runs: 'Runs',
	framesAnalysed: 'Frames analysed',
	framesExcluded: 'Frames excluded',
	durationS: 'Duration (s)',
	rawNote: 'The original VProf reports are in <code>results/&lt;map&gt;/</code> in the repository.',
	footer: 'Data: CS2 VProf performance report. Charts drawn with plain SVG, no chart libraries.',
	source: 'Code and data on GitHub',
	noRun: 'No run for the selected compositors.',
	value: 'Value',
	vsBestShort: 'vs best'
};

export type Key = keyof Dict;
const DICTS: Record<Lang, Dict> = { pt, en };

export function t(key: Key): string {
	return DICTS[i18n.lang][key];
}

/** Plain-language names for VProf scopes: [name, description] per language. */
const SCOPES_PT: Record<string, [string, string]> = {
	'Client Rendering': ['Montar o quadro', 'O processador prepara e envia o trabalho de desenho do quadro.'],
	'Frame Boundary': ['Finalizar o quadro', 'Trabalho de fim de quadro, incluindo esperar a placa de vídeo e a swapchain ficarem prontas.'],
	Present_RenderDevice: ['Entregar o quadro para a tela', 'Passar o quadro pronto para o driver e o compositor exibirem. É aqui que o compositor mais pesa.'],
	'Client Simulation': ['Lógica do cliente', 'O cliente do jogo atualizando o mundo: movimento, efeitos, previsão.'],
	ClientSimulateFrame: ['Atualização por quadro', 'A parte da lógica do cliente que roda a cada quadro.'],
	ClientSimulateTick: ['Atualização por tick', 'Lógica do cliente que roda nos ticks do jogo.'],
	'Server Simulation': ['Lógica do servidor', 'O servidor local rodando a partida (o benchmark roda offline).'],
	'Server Game': ['Regras do jogo no servidor', 'Regras e entidades do jogo no servidor local.'],
	'Server Animation': ['Animação no servidor', 'Animação de jogadores e modelos no servidor.'],
	UserCommands: ['Processar comandos', 'Aplicar seus comandos (teclado e mouse) ao jogo.'],
	Networking: ['Rede', 'Enviar e receber pacotes do jogo (aqui, local).']
};
const SCOPES_EN: Record<string, [string, string]> = {
	'Client Rendering': ['Building the frame', 'The CPU prepares and submits the drawing work for the frame.'],
	'Frame Boundary': ['Finishing the frame', 'End-of-frame work, including waiting for the GPU and the swapchain to be ready.'],
	Present_RenderDevice: ['Handing the frame to the screen', 'Passing the finished frame to the driver and compositor for display. This is where the compositor matters most.'],
	'Client Simulation': ['Client game logic', 'The game client updating the world: movement, effects, prediction.'],
	ClientSimulateFrame: ['Client per-frame update', 'The part of client logic that runs every frame.'],
	ClientSimulateTick: ['Client tick update', 'Client logic that runs on game ticks.'],
	'Server Simulation': ['Server game logic', 'The local game server running the match (the benchmark runs offline).'],
	'Server Game': ['Server game rules', 'Game rules and entities on the local server.'],
	'Server Animation': ['Server animation', 'Player and model animation on the server.'],
	UserCommands: ['Processing input', 'Applying your inputs (user commands) to the game.'],
	Networking: ['Networking', 'Sending and receiving game packets (local here).']
};
export const RENDER_SCOPES = ['Client Rendering', 'Frame Boundary', 'Present_RenderDevice'];
export const LOGIC_SCOPES = Object.keys(SCOPES_EN).filter((k) => !RENDER_SCOPES.includes(k));
export function scopeText(key: string): [string, string] {
	return (i18n.lang === 'pt' ? SCOPES_PT : SCOPES_EN)[key] ?? [key, ''];
}
