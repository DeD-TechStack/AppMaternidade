if (process.permission?.has('net') !== false || process.permission?.has('child') !== false) {
  throw new Error('Vitest worker must deny network and subprocesses');
}
