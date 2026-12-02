# QA : dossier de travail (planches, transcriptions, rendus intermédiaires), hors dépôt
QA=${QA:-/tmp/qa}
set -e
cd /home/user/Metabase-Formation
ffmpeg -v error -y -i $QA/refaits/04_avant.mp4 -filter_complex "[0:v]trim=0:317.95,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=2.0[v];[0:a]atrim=0:318.9,asetpts=PTS-STARTPTS,apad=whole_dur=319.95[a]" -map '[v]' -map '[a]' -c:v libx264 -preset medium -crf 10 -pix_fmt yuv420p -c:a aac -b:a 320k -t 319.95 $QA/refaits/04_inter.mp4
python3 outils/montage/carte_fin/ajouter_carte_fin.py $QA/refaits/04_inter.mp4 $QA/refaits/04.mp4 --fin-voix 318.35
ffmpeg -v error -y -i $QA/refaits/14_avant.mp4 -filter_complex "[0:v]trim=0:330.90,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=8.6[v];[0:a]asplit=2[a1][a2];[a1]atrim=0:336.80,asetpts=PTS-STARTPTS,apad=pad_dur=0.50[x];[a2]atrim=340.30:341.40,asetpts=PTS-STARTPTS[y];[x][y]concat=n=2:v=0:a=1,apad=whole_dur=339.45[a]" -map '[v]' -map '[a]' -c:v libx264 -preset medium -crf 10 -pix_fmt yuv420p -c:a aac -b:a 320k -t 339.45 $QA/refaits/14_inter.mp4
python3 outils/montage/carte_fin/ajouter_carte_fin.py $QA/refaits/14_inter.mp4 $QA/refaits/14.mp4 --fin-voix 338.40
echo terminé
