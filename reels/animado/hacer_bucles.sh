set -e; cd "$(dirname "$0")"
for par in "mona porque" "bombas dicen" "zanzibar dicen" "emus cuando" "limon cuando"; do
  set -- $par; M=$1
  python3 bucle.py $M $2 > /dev/null
  python3 alinear.py ${M}_bucle voz_${M}_bucle.wav voz_${M}_bucle.words.json > /dev/null
  python3 ${M}_bucle.py voz_${M}_bucle.wav voz_${M}_bucle.words.json c_${M}_bucle.mp4
done
python3 alinear.py onoda voz_onoda_bucle.wav voz_onoda_bucle.words.json > /dev/null; python3 onoda.py voz_onoda_bucle.wav voz_onoda_bucle.words.json c_onoda_bucle.mp4
