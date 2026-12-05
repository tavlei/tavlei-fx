import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { listCommands, runCli } from '../src/cli';

const hasFfmpeg = (() => { try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return true; } catch { return false; } })();
const dir = mkdtempSync(join(tmpdir(), 'fx-video-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('factory video', () => {
  it('is a registered command', () => {
    expect(listCommands()).toContain('video');
  });
  it('needs <role>/<variant>/<style> and --out', async () => {
    expect(await runCli(['video'])).toBe(1);
  });
  it.skipIf(!hasFfmpeg)('renders an H.264 yuv420p 720x720 30 fps mp4 for the whole effect', async () => {
    const out = join(dir, 'orb.mp4');
    expect(await runCli(['video', 'projectile/orb/toon', '--element', 'fire', '--out', out])).toBe(0);
    expect(existsSync(out) && statSync(out).size > 1000).toBe(true);
    const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,pix_fmt,width,height,r_frame_rate,nb_frames', '-of', 'default=nw=1', out]).toString();
    expect(probe).toContain('codec_name=h264');
    expect(probe).toContain('pix_fmt=yuv420p');
    expect(probe).toContain('width=720');
    expect(probe).toContain('height=720');
    expect(probe).toContain('r_frame_rate=30/1');
    expect(Number(/nb_frames=(\d+)/.exec(probe)![1])).toBeGreaterThan(12);
  }, 180_000);
});
