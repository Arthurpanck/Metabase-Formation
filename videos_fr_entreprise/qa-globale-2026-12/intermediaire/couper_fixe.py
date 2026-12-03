"""Retire un passage [a, b] d'une vidéo (image fixe et silence de part et d'autre), réencodage libx264 crf 17 / AAC.
Usage : couper_fixe.py entree sortie a b"""
import sys, subprocess
src, dst, a, b = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
v = f"select='not(between(t,{a},{b}))',setpts=N/30/TB"
au = f"aselect='not(between(t,{a},{b}))',asetpts=N/SR/TB"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', v, '-af', au, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium',
                '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', dst], check=True)
