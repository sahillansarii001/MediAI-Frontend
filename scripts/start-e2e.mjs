import { spawn } from 'node:child_process';

const child = spawn('npx', ['next', 'dev', '-p', '3100'], {
    stdio: 'inherit',
    shell: true,
    env: {
        ...process.env,
        NEXT_PUBLIC_API_URL: 'http://localhost:5100/api',
    },
});

const stop = () => {
    child.kill();
    process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
child.on('exit', (code) => process.exit(code ?? 0));
