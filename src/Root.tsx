import { Composition } from 'remotion';
import { DudukShort } from './scenes/DudukShort';
import { FPS, TOTAL_FRAMES } from './timeline';

export const Root = () => (
	<>
		<Composition
			id="MainShort"
			component={DudukShort}
			width={1080}
			height={1920}
			fps={FPS}
			durationInFrames={TOTAL_FRAMES}
		/>
	</>
);
