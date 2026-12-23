export function recordClip(stream: MediaStream, onClip: (clip: Blob) => void) {
  const pieces: Blob[] = [];
  const machine = new MediaRecorder(stream);
  machine.ondataavailable = (event) => pieces.push(event.data);
  machine.onstop = () => {
    stream.getTracks().forEach((track) => track.stop());
    onClip(new Blob(pieces, { type: machine.mimeType }));
  };
  machine.start();
  return machine;
}

export function dropClip(machine: MediaRecorder) {
  machine.onstop = null;
  machine.stream.getTracks().forEach((track) => track.stop());
}
