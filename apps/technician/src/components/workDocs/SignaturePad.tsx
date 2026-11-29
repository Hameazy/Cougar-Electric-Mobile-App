// Finger (or mouse) signature box built from plain Views, so it works on
// phones and the web without adding a drawing library.
import { useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import type { SignaturePoint, SignatureStroke } from '../../workDocs/workDocTypes';
import { C } from './ui';

type Props = {
  strokes: SignatureStroke[];
  onStrokeEnd: (stroke: SignatureStroke) => void;
  onDrawingChange: (drawing: boolean) => void;
};

const PAD_HEIGHT = 170;
// on the web, stop the page from scrolling while someone signs with a finger
const webPad = Platform.OS === 'web' ? ({ touchAction: 'none', cursor: 'crosshair' } as object) : null;
const INK = '#FFFFFF';
const LINE = 3;

function pointFrom(event: GestureResponderEvent): SignaturePoint {
  const { locationX, locationY } = event.nativeEvent;
  return { x: Math.round(locationX), y: Math.round(locationY) };
}

function Segment({ from, to }: { from: SignaturePoint; to: SignaturePoint }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.max(LINE, Math.hypot(dx, dy));
  return (
    <View
      style={{
        position: 'absolute',
        left: (from.x + to.x) / 2 - length / 2,
        top: (from.y + to.y) / 2 - LINE / 2,
        width: length,
        height: LINE,
        borderRadius: LINE,
        backgroundColor: INK,
        transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
      }}
    />
  );
}

function Stroke({ stroke }: { stroke: SignatureStroke }) {
  if (stroke.length === 1) return <Segment from={stroke[0]} to={stroke[0]} />;
  return (
    <>
      {stroke.slice(1).map((point, index) => (
        <Segment key={index} from={stroke[index]} to={point} />
      ))}
    </>
  );
}

export default function SignaturePad({ strokes, onStrokeEnd, onDrawingChange }: Props) {
  const [live, setLive] = useState<SignatureStroke>([]);
  // the stroke being drawn right now; only touched inside the touch handlers
  const liveRef = useRef<SignatureStroke>([]);

  const finish = () => {
    if (liveRef.current.length > 0) onStrokeEnd(liveRef.current);
    liveRef.current = [];
    setLive([]);
    onDrawingChange(false);
  };

  const empty = strokes.length === 0 && live.length === 0;

  return (
    <View
      accessible
      accessibilityLabel="Signature box. Ask the customer to sign with their finger."
      style={[styles.pad, webPad]}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event) => {
        onDrawingChange(true);
        liveRef.current = [pointFrom(event)];
        setLive(liveRef.current);
      }}
      onResponderMove={(event) => {
        const next = pointFrom(event);
        const last = liveRef.current[liveRef.current.length - 1];
        // skip tiny moves so long signatures don't create thousands of views
        if (last && Math.hypot(next.x - last.x, next.y - last.y) < 3) return;
        liveRef.current = [...liveRef.current, next];
        setLive(liveRef.current);
      }}
      onResponderRelease={finish}
      onResponderTerminate={finish}
    >
      {/* children ignore touches so locationX/Y are always measured from the pad */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {empty && <Text style={styles.placeholder}>Customer signs here</Text>}
        <View style={styles.baseline} />
        <Text style={styles.cross}>✕</Text>
        {strokes.map((stroke, index) => <Stroke key={index} stroke={stroke} />)}
        {live.length > 0 && <Stroke stroke={live} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: {
    height: PAD_HEIGHT,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#0B1628',
    overflow: 'hidden',
  },
  placeholder: {
    position: 'absolute',
    top: PAD_HEIGHT / 2 - 22,
    width: '100%',
    textAlign: 'center',
    color: C.faint,
    fontSize: 14,
  },
  baseline: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 40,
    height: 1,
    backgroundColor: '#3A475E',
  },
  cross: { position: 'absolute', left: 24, bottom: 46, color: '#3A475E', fontSize: 14 },
});
