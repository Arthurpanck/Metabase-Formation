QA=${QA:-/tmp/qa}
set -e
cd /home/user/Metabase-Formation
# 09 : « À bientôt ! » finit à 123,30 s, la carte arrivait 0,1 s après : dernière image (123,35) tenue, coupe 1 s après la voix
ffmpeg -v error -y -i $QA/refaits/09_avant.mp4 -filter_complex "[0:v]trim=0:123.35,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=1.3[v];[0:a]atrim=0:123.38,asetpts=PTS-STARTPTS,apad=whole_dur=124.65[a]" -map '[v]' -map '[a]' -c:v libx264 -preset medium -crf 10 -pix_fmt yuv420p -c:a aac -b:a 320k -t 124.65 $QA/refaits/09_inter.mp4
python3 outils/montage/carte_fin/ajouter_carte_fin.py $QA/refaits/09_inter.mp4 $QA/refaits/09.mp4 --fin-voix 123.30
