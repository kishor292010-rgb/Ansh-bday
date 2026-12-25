# Birthday website for Ansh

## Run on your tablet (Termux)
Download BIRTHDAY-ANSH.zip, then:

    pkg update -y && pkg install -y python unzip
    termux-setup-storage        # tap Allow
    cd ~ && unzip -o ~/storage/downloads/BIRTHDAY-ANSH.zip
    cd ~/BIRTHDAY-ANSH && python -m http.server 8000 --bind 127.0.0.1

Open http://localhost:8000 in Chrome. Stop the server with Ctrl+C.

## Change things
- Words: js/config.js (nano js/config.js, then Ctrl+O, Enter, Ctrl+X)
- Photos: already included as assets/images/photo1.jpg to photo5.jpg
- Your own song: cp ~/storage/downloads/YOURSONG.mp3 assets/music/song.mp3

## Test
Open every screen. On the cake, try blowing, then "Return to beginning" at the end and try the manual button.
Also deny the microphone once. Open each photo, the slideshow, all three gifts and the scratch card.

## Put it online (Netlify Drop)
Open app.netlify.com/drop in Chrome, upload the zip (re-zip after edits:
`pkg install zip && cd ~ && zip -r storage/downloads/BIRTHDAY-ANSH.zip BIRTHDAY-ANSH`),
and sign in to keep the site. The link is HTTPS, so the microphone works.
Anyone with the link can see the photos, so ask Ansh before sharing it widely.
