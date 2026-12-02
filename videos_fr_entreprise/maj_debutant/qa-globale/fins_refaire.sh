# QA : dossier de travail (planches, transcriptions, rendus intermédiaires), hors dépôt
QA=${QA:-/tmp/qa}
set -e
cd /home/user/Metabase-Formation
Q=$QA
C=outils/montage/carte_fin/ajouter_carte_fin.py
D=videos_fr_entreprise/1-debutant
mkdir -p $Q/refaits
f(){ ls $D/$1\ -*.mp4; }
# 03 : « Simple, non ? » (fin 238,25) ; « Merci d'avoir regardé et à bientôt » + logo de fondu retirés
cp "$(f 03)" $Q/refaits/03_avant.mp4
python3 $C $Q/refaits/03_avant.mp4 $Q/refaits/03.mp4 --fin-voix 238.25
# 05 : « …beaucoup à vous apprendre. » (fin 260,25) ; « Merci d'avoir regardé et à bientôt » + logo retirés
cp "$(f 05)" $Q/refaits/05_avant.mp4
python3 $C $Q/refaits/05_avant.mp4 $Q/refaits/05.mp4 --fin-voix 260.25
# 07 : « …c'est facile. » (fin 302,25) ; « Merci d'avoir regardé. » (303,05) retiré
cp "$(f 07)" $Q/refaits/07_avant.mp4
python3 $C $Q/refaits/07_avant.mp4 $Q/refaits/07.mp4 --fin-voix 302.25 --coupe 303.0
# 04 : « Et bon filtrage ! » finit à 318,35 alors que l'image part en fondu vers le logo à 318,0 : dernière image tenue
cp "$(f 04)" $Q/refaits/04_avant.mp4
ffmpeg -v error -y -i $Q/refaits/04_avant.mp4 -filter_complex \
 "[0:v]trim=0:317.95,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=2.0[v];[0:a]atrim=0:318.9,asetpts=PTS-STARTPTS,apad=whole_dur=319.95[a]" \
 -map '[v]' -map '[a]' -c:v libx264 -preset medium -crf 10 -pix_fmt yuv420p -c:a pcm_s16le -t 319.95 $Q/refaits/04_inter.mkv
python3 $C $Q/refaits/04_inter.mkv $Q/refaits/04.mp4 --fin-voix 318.35
# 14 : écran vide (331,0) puis logo (336,5-342) sous la conclusion ; « Et bien plus encore. » isolé à 340,35
#      → tableau de bord tenu dès 330,95 ; « Et bien plus encore. » (340,30-341,40) avancé à 337,30
cp "$(f 14)" $Q/refaits/14_avant.mp4
ffmpeg -v error -y -i $Q/refaits/14_avant.mp4 -filter_complex \
 "[0:v]trim=0:330.95,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=8.5[v];\
[0:a]asplit=2[a1][a2];[a1]atrim=0:336.80,asetpts=PTS-STARTPTS,apad=pad_dur=0.50[x];\
[a2]atrim=340.30:341.40,asetpts=PTS-STARTPTS[y];[x][y]concat=n=2:v=0:a=1,apad=whole_dur=339.45[a]" \
 -map '[v]' -map '[a]' -c:v libx264 -preset medium -crf 10 -pix_fmt yuv420p -c:a pcm_s16le -t 339.45 $Q/refaits/14_inter.mkv
python3 $C $Q/refaits/14_inter.mkv $Q/refaits/14.mp4 --fin-voix 338.40
echo terminé
