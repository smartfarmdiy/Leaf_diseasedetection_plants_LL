import { execSync } from 'child_process';

try {
  console.log('Running git checkout...');
  const output = execSync('git checkout src/App.tsx', { encoding: 'utf-8' });
  console.log('Success:', output);
} catch (error: any) {
  console.error('Error running git checkout:', error.message);
  if (error.stdout) console.log('stdout:', error.stdout);
  if (error.stderr) console.log('stderr:', error.stderr);
}
