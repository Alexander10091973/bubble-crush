// Sprachen. Deutsch steht direkt im Code und in index.html und ist zugleich der Schlüssel für die Übersetzung.
// test/lang.test.js meldet jeden deutschen Text, zu dem die koreanische Fassung fehlt.
// Neue koreanische Zeichen: danach tools/korean-font.sh laufen lassen, damit die Schrift sie enthält.
export const LANGS = { de: 'Deutsch', ko: '한국어' };

export const KO = {
  // Titelbild
  '50 Räume in fünf Welten': '다섯 세계, 50개의 방',
  'Puste Monster in Blasen.': '비눗방울을 불어 몬스터를 가두세요.',
  'Schiebe volle Blasen zusammen, sie verschmelzen.': '몬스터가 든 방울끼리 밀어 붙이면 하나로 합쳐져요.',
  'Spring hinein, bevor sie aufgehen. Je voller, desto mehr Punkte.': '방울이 풀리기 전에 뛰어들어 터뜨리세요. 많이 들어 있을수록 점수가 높아요.',
  'Leere Blasen sind Trampoline: Halte Springen gedrückt.': '빈 방울은 트램펄린이에요. 점프를 꾹 누르고 있으세요.',
  'Links ziehen zum Laufen, rechts springen und pusten.': '왼쪽을 밀어 움직이고, 오른쪽 버튼으로 점프하고 방울을 불어요.',
  'Laufen: A/D oder Pfeile. Springen: W oder Pfeil hoch. Pusten: Leertaste oder Enter. Kraft: E.': '이동: A/D 또는 방향키. 점프: W 또는 위쪽 방향키. 불기: 스페이스바 또는 엔터. 파워: E.',
  'Spielen': '게임 시작', 'Weiter in Raum {0}': '{0}번 방에서 계속', 'Neues Spiel': '새 게임', 'Wirklich neu anfangen?': '정말 새로 시작할까요?',
  'Hilfe': '도움말', 'Bestenliste': '순위표', 'Einstellungen': '설정', 'Design-Modus': '디자인 모드', 'App installieren': '앱 설치',
  // Bildschirm und Knöpfe
  'Spielfeld': '게임 화면', 'Nächstes Extraherz': '다음 추가 하트', 'Pause': '일시정지', 'Pusten': '불기', 'Springen': '점프', 'Kraft': '파워',
  '{0} Herzen': '하트 {0}개', 'bei {0}': '{0}점에', 'Raum {0}': '{0}번 방', 'Raum {0}/{1}': '방 {0}/{1}', 'Test:': '테스트:', 'Geheimraum': '비밀의 방', 'Kraft auslösen: {0}': '파워 쓰기: {0}',
  // Kraft aussuchen
  'Such dir eine Kraft aus!': '파워를 하나 고르세요!',
  'Du hebst sie auf und löst sie aus, wann du willst. Dann gilt sie für den ganzen Raum.': '간직해 두었다가 원할 때 쓰세요. 쓰면 그 방이 끝날 때까지 계속돼요.',
  'Du hast noch: {0}. Eine neue Kraft ersetzt sie.': '아직 갖고 있는 파워: {0}. 새로 고르면 바뀌어요.',
  'Feuer': '불꽃', '{0} Feuerkugeln, treffen Endgegner besonders stark': '불덩이 {0}발, 보스에게 특히 강해요',
  // Pause und Einstellungen
  'Design-Modus: Werkzeug antippen, um es sofort zu bekommen.': '디자인 모드: 도구를 누르면 바로 받을 수 있어요.',
  'Unverwundbar': '무적', 'Voriger Raum': '이전 방', 'Nächster Raum': '다음 방',
  'Größe der Knöpfe': '버튼 크기', 'Immer weiter auf Blasen hüpfen, auch ohne Knopf': '버튼을 누르지 않아도 방울 위에서 계속 튀기',
  'Seiten tauschen (Linkshänder)': '좌우 바꾸기 (왼손잡이용)', 'Musik': '음악', 'Geräusche': '효과음', 'Vibration, falls das Gerät sie kann': '진동 (지원하는 기기에서)',
  'Sprache': '언어', 'Weiter': '계속하기', 'Fertig': '완료', 'Raum neu': '방 다시 시작', 'Titelbild': '첫 화면',
  'Dein Spiel ist gespeichert. Du kannst jederzeit aufhören und später hier weiterspielen.': '게임이 저장되었어요. 언제든 그만두고 나중에 여기서 이어서 할 수 있어요.',
  // Ende
  'Nochmal': '다시 하기', 'Andere Welt': '다른 세계', 'Nochmal ab Raum {0}': '{0}번 방부터 다시', 'Raum {0} nochmal': '{0}번 방 다시',
  'Die Seifenfabrik ist sauber!': '비누 공장이 깨끗해졌어요!',
  "Versuch's nochmal!": '다시 한번 해 봐요!', 'Nicht aufgeben!': '포기하지 마세요!', 'Gleich nochmal, du schaffst das!': '한 번 더, 할 수 있어요!',
  'Das war knapp!': '아슬아슬했어요!', 'Da hat nicht viel gefehlt!': '조금만 더 하면 됐는데!', 'Fast geschafft!': '거의 다 했어요!', 'So nah dran!': '정말 코앞이었어요!',
  '{0} Punkte.': '{0}점.', 'Das ist dein neuer Rekord.': '새로운 최고 기록이에요!', 'Dein Rekord: {0}.': '최고 기록: {0}점.',
  'Vollste Blase: {0}.': '한 방울에 최대 {0}마리.', 'Tipp: Spring in die vollen Blasen.': '팁: 몬스터가 든 방울에 뛰어드세요.',
  // Installieren
  'Als App installieren': '앱으로 설치하기', 'Lade die Android-App herunter.': '안드로이드 앱을 내려받으세요.',
  'Öffne die Datei bubble-crush.apk aus den Downloads.': '다운로드 폴더에서 bubble-crush.apk 파일을 여세요.',
  'Fragt Android nach, erlaube deinem Browser das Installieren und tippe auf Installieren.': '안드로이드가 물어보면 브라우저의 앱 설치를 허용하고 설치를 누르세요.',
  'Die App läuft auch ohne Internet. Dein Fortschritt aus dem Browser wird nicht übernommen.': '앱은 인터넷 없이도 돼요. 브라우저에서 하던 진행 상황은 옮겨지지 않아요.',
  'App herunterladen': '앱 내려받기', 'Zurück': '뒤로',
  'Update auf {0}': '{0} 버전으로 업데이트', 'Dein Fortschritt bleibt erhalten.': '진행 상황은 그대로 남아요.',
  'Der Samsung-Browser kann Web-Apps zurzeit oft nicht installieren: Android blockiert sie, oder es passiert einfach nichts. Mit Chrome klappt es.': '삼성 인터넷 브라우저에서는 지금 웹 앱 설치가 잘 안 될 때가 많아요. 안드로이드가 막거나 아무 일도 일어나지 않아요. 크롬에서는 돼요.',
  'In Chrome installieren': '크롬에서 설치하기', 'Deine Startpunkte kommen mit. Ein angefangenes Spiel und dein Name in der Bestenliste bleiben in diesem Browser.': '시작 지점은 함께 옮겨져요. 하던 게임과 순위표의 별명은 이 브라우저에 남아요.',
  'Das Spiel bekommt ein Symbol auf dem Startbildschirm. Dein Fortschritt bleibt erhalten.': '홈 화면에 게임 아이콘이 생겨요. 진행 상황은 그대로 남아요.', 'Direkt installieren': '바로 설치하기',
  'Im Menü deines Browsers steht „App installieren“ oder „Zum Startbildschirm hinzufügen“.': '브라우저 메뉴에서 "앱 설치" 또는 "홈 화면에 추가"를 고르세요.', 'Oder als APK-Datei laden': '또는 APK 파일로 받기',
  // Bestenliste
  'Dein Spitzname': '별명', 'Mitmachen': '참가하기', 'Speichern': '저장', 'Namen ändern': '이름 바꾸기', 'Eintrag löschen': '기록 삭제',
  'Den Namen und dein bestes Ergebnis sehen alle, die das Spiel haben. Nimm also nicht deinen vollen Namen.': '별명과 최고 점수는 이 게임을 하는 모든 사람이 볼 수 있어요. 진짜 이름은 쓰지 마세요.',
  'Wird geladen …': '불러오는 중…', 'Noch ist niemand eingetragen.': '아직 아무도 없어요.',
  'Du bist dabei. Dein Eintrag erscheint nach deinem nächsten Spiel.': '참가했어요. 다음 게임이 끝나면 기록이 나타나요.',
  'Dein letztes Ergebnis ist noch nicht hochgeladen. Es wird später noch einmal versucht.': '마지막 점수가 아직 올라가지 않았어요. 나중에 다시 시도할게요.',
  'Die Bestenliste ist gerade nicht erreichbar. Bist du online?': '지금은 순위표를 불러올 수 없어요. 인터넷에 연결되어 있나요?',
  'Tippe noch einmal auf "Eintrag löschen", um deinen Namen und dein Ergebnis zu entfernen.': '별명과 점수를 지우려면 "기록 삭제"를 한 번 더 누르세요.',
  'Das hat nicht geklappt. Bist du online?': '잘 안 됐어요. 인터넷에 연결되어 있나요?',
  // Startpunkt
  'Wo startest du?': '어디서 시작할까요?', 'Du beginnst mit drei Herzen und null Punkten.': '하트 세 개, 0점으로 시작해요.',
  'Du beginnst mit drei Herzen und null Punkten. Dein Spiel in Raum {0} geht dabei verloren.': '하트 세 개, 0점으로 시작해요. {0}번 방에서 하던 게임은 사라져요.',
  'Welt {0}: {1}': '세계 {0}: {1}', 'ab Raum {0}': '{0}번 방부터',
  'Tippe auf einen Raum, um ihn zu testen. Fortschritt und Rekord bleiben unverändert. Im Pausenmenü wechselst du den Raum und holst dir jedes Werkzeug.': '방을 누르면 테스트할 수 있어요. 진행 상황과 최고 기록은 바뀌지 않아요. 일시정지 메뉴에서 방을 바꾸고 도구를 받을 수 있어요.',
  // Hilfe
  'Auf Blasen klettern': '방울 타고 올라가기',
  'Lande von oben auf einer leeren Blase, während du Springen oder Pusten gedrückt hältst, dann federst du hoch. Mit Springen geht es höher. Lässt du los, zerplatzt die Blase und du fällst.': '점프나 불기를 누른 채 빈 방울 위로 내려앉으면 위로 튀어 올라요. 점프를 누르면 더 높이 올라가요. 손을 떼면 방울이 터지고 아래로 떨어져요.',
  'So kommst du überall hinauf: Stell dich an eine Wand, spring und halte Pusten zur Wand gedrückt. Du landest auf deiner eigenen Blase, federst hoch und pustest gleich die nächste. In jeder Welt gibt es einen Raum, in dem die Monster in Nestern sitzen: Dort kommst du nur so hin.': '어디든 올라가는 방법이에요. 벽 옆에 서서 점프한 다음, 벽을 보고 불기를 계속 누르세요. 내가 분 방울을 밟고 튀어 오르면서 바로 다음 방울을 불게 돼요. 세계마다 몬스터가 둥지에 숨어 있는 방이 하나씩 있는데, 그곳은 이렇게만 갈 수 있어요.',
  'Gut zu wissen': '알아 두면 좋아요',
  'Hörst du auf, wird dein Spiel gespeichert und du machst später genau dort weiter. Deine Herzen nimmst du von Raum zu Raum mit. Sind alle weg, beginnst du neu. Hast du einen Endgegner besiegt, darfst du ab jetzt auch am Anfang der nächsten Welt starten. Du beginnst dort mit drei Herzen und null Punkten.': '그만두면 게임이 저장되고 나중에 바로 그 자리에서 이어서 할 수 있어요. 하트는 다음 방으로 그대로 가져가요. 하트가 모두 없어지면 새로 시작해요. 보스를 이기면 그때부터 다음 세계의 첫 방에서도 시작할 수 있어요. 그때는 하트 세 개, 0점으로 시작해요.',
  'Blasen mit Tropfen, Blitz oder Flamme: Spring hinein, dann räumt das Element Monster weg.': '물방울, 번개, 불꽃이 든 방울에 뛰어들면 그 힘이 몬스터를 치워 줘요.',
  'Blasen, die sich deutlich überlappen, sind verhakt. Lässt du eine davon platzen, platzt die ganze Traube mit. Dafür springst du in eine volle Blase, oder du landest auf einer leeren und hältst dabei keinen Knopf.': '눈에 띄게 겹친 방울들은 서로 이어져 있어요. 하나를 터뜨리면 이어진 방울이 모두 함께 터져요. 몬스터가 든 방울에 뛰어들거나, 아무 버튼도 누르지 않고 빈 방울 위에 내려앉으면 터져요.',
  'Mehrere Monster auf einmal bringen einen Buchstaben. Was passiert wohl, wenn das Wort fertig ist?': '몬스터를 한 번에 여러 마리 치우면 글자가 하나 나와요. 글자를 모으면 SAUBER, 독일어로 "깨끗하다"는 낱말이 돼요. 낱말을 완성하면 무슨 일이 생길까요?',
  'Auch Punkte bringen Extraherzen: bei 3.000, 8.000 und 15.000, danach alle 10.000. Hast du schon fünf Herzen, wartet das nächste auf dich.': '점수를 모아도 하트를 더 받아요. 3,000점, 8,000점, 15,000점, 그다음부터는 10,000점마다 받아요. 하트가 이미 다섯 개라면 다음 하트가 기다리고 있을 거예요.',
  'Siehst du neben oder unter dem Spielfeld eine Reihe aus Monstern und einer Truhe? Räum zuerst alle Monster der ersten Farbe weg, dann alle der nächsten. Ein gelber Pfeil zeigt, wer dran ist. Schaffst du die Reihenfolge, bekommst du eine Schatztruhe. Darin suchst du dir eine Kraft aus und hebst sie auf, zum Beispiel für den nächsten Endgegner. Du löst sie mit dem Knopf Kraft aus, am PC mit E, am Gamepad mit Y. Sie gilt dann für den ganzen Raum. Lässt du selbst eine falsche Blase platzen, ist die Truhe weg, der Raum geht trotzdem weiter. Reißt eine Kette eine falsche Blase mit, kommt das Monster wütend wieder frei.': '게임 화면 옆이나 아래에 몬스터들과 상자가 한 줄로 보이나요? 먼저 첫 번째 색 몬스터를 모두 치우고, 그다음 색으로 넘어가세요. 노란 화살표가 지금 차례를 알려 줘요. 순서를 지키면 보물 상자를 받아요. 상자에서 파워를 하나 골라 간직해 두었다가, 예를 들면 다음 보스에게 쓸 수 있어요. 파워 버튼으로 쓰고, PC에서는 E, 게임패드에서는 Y를 눌러요. 쓰면 그 방이 끝날 때까지 계속돼요. 직접 틀린 방울을 터뜨리면 상자는 사라지지만 방은 계속할 수 있어요. 이어진 방울이 터지면서 틀린 방울까지 터지면, 그 몬스터는 화가 나서 다시 튀어나와요.',
  'In manchen Räumen steht ein Waschzuber. Jede Blase, die du pustest, macht ihn voller. Behalte ihn im Auge!': '어떤 방에는 빨래통이 있어요. 방울을 불 때마다 점점 차올라요. 잘 지켜보세요!',
  'Weiße Pfeile zeigen die Luftströmung. Sie trägt alle Blasen mit, so sammeln sie sich an einer Stelle.': '하얀 화살표는 바람의 방향이에요. 방울이 바람을 타고 한곳으로 모여요.',
  'Nach 45 Sekunden werden alle Monster wütend, später steigt Schmutzwasser. Ein Treffer beruhigt sie wieder.': '45초가 지나면 모든 몬스터가 화를 내고, 나중에는 더러운 물이 차올라요. 한 번 맞으면 몬스터는 다시 얌전해져요.',
  'Ein paar Geheimnisse stehen hier nicht. Findest du sie heraus?': '여기에 적지 않은 비밀도 몇 가지 있어요. 찾아낼 수 있을까요?',
  'Endgegner': '보스',
  'Am Ende jeder Welt wartet ein Bosskampf. Schäume den Gegner mit Blasen ein. Ist der Balken voll, steckt er kurz in einer Riesenblase: Spring hinein!': '각 세계의 끝에는 보스가 기다려요. 방울을 불어 보스를 거품으로 덮으세요. 막대가 다 차면 보스가 잠깐 커다란 방울에 갇혀요. 그때 뛰어드세요!',
  'Ab Raum 20 erscheinen im Bosskampf Feuer zum Einsammeln. Jedes gibt dir drei Schüsse, die von selbst zum Gegner fliegen und viel stärker sind als Blasen. Plattformen halten sie auf. Die gepunktete Linie zeigt dir, ob der Weg frei ist. Ist ein Gegner unsichtbar, fliegt das Feuer nur geradeaus. Beim Drachen ist der ganze Körper gefährlich. Kommst du ihm nahe, schlägt er mit dem Schwanz. Der rote Bogen zeigt vorher, wo.': '20번 방부터는 보스와 싸울 때 주울 수 있는 불꽃이 나와요. 하나에 세 발씩 쏠 수 있고, 스스로 보스를 향해 날아가며 방울보다 훨씬 강해요. 발판에 부딪히면 막혀요. 점선을 보면 길이 뚫려 있는지 알 수 있어요. 보스가 보이지 않을 때는 불꽃이 똑바로만 날아가요. 용은 온몸이 위험해요. 가까이 가면 꼬리를 휘둘러요. 어디를 칠지 빨간 곡선이 미리 알려 줘요.',
  'Bleibst du zu lange an einer Stelle, nimmt dich der Gegner aufs Korn. Eine Zielscheibe zeigt, wohin er kommt: Geh schnell zur Seite!': '한곳에 너무 오래 있으면 보스가 나를 노려요. 과녁이 보스가 올 곳을 보여 주니 얼른 옆으로 피하세요!',
  'Jeder Angriff kündigt sich an, und es kommt immer nur einer auf einmal. Wer einen Endgegner besiegt, bekommt ein Extraherz.': '모든 공격은 미리 신호를 보내고, 한 번에 하나씩만 와요. 보스를 이기면 하트를 하나 더 받아요.',
  'Monster': '몬스터', 'Werkzeuge': '도구',
  'Etwa alle 15 Sekunden erscheint eines. Räumst du mehrere Monster auf einmal weg, kommt es sofort.': '15초쯤마다 하나씩 나타나요. 몬스터를 한 번에 여러 마리 치우면 바로 나와요.',
  ', nur aus der Schatztruhe': ' (보물 상자에서만 나와요)', ', {0} Sekunden': ' ({0}초)',
  // Zu zweit
  'Ihr braucht zwei Geräte. Auf dem einen tippst du auf Spiel eröffnen, auf dem anderen tippt dein Mitspieler auf Mitspielen.': '기기 두 대가 필요해요. 한 기기에서는 "게임 만들기"를, 다른 기기에서는 친구가 "같이 하기"를 눌러요.',
  'Warte auf deinen Mitspieler …': '친구를 기다리는 중…', 'Einladung schicken': '초대 보내기',
  'Schick deinem Mitspieler die Einladung. Er tippt auf seinem Gerät auf den Link und ist dabei.': '친구에게 초대를 보내세요. 친구가 자기 기기에서 링크를 누르면 바로 들어와요.',
  'Oder er öffnet das Spiel selbst, tippt auf Zu zweit, dann auf Mitspielen und gibt den Code ein.': '또는 친구가 직접 게임을 열고 "둘이서 하기"와 "같이 하기"를 누른 다음 코드를 넣어요.',
  'Du kannst schon losspielen. Er kommt dann einfach dazu, der Code gilt weiter. Er steht auch in der Pause.': '먼저 시작해도 돼요. 코드는 계속 쓸 수 있고 친구는 나중에 바로 들어와요. 코드는 일시정지 화면에도 나와요.',
  'Code für deinen Mitspieler: {0}': '친구에게 알려 줄 코드: {0}', 'Dein Mitspieler ist da!': '친구가 왔어요!',
  'Das Spiel ist gefunden, aber die Geräte kommen nicht zueinander. Geht am besten beide ins selbe WLAN. Ich versuche es weiter …': '게임은 찾았지만 두 기기가 서로 연결되지 않아요. 둘 다 같은 와이파이를 쓰는 게 좋아요. 계속 시도하는 중…',
  'Ich finde das Spiel {0} noch nicht. Ist auf dem anderen Gerät das Fenster mit dem Code offen? Ich suche weiter …': '{0} 게임을 아직 찾지 못했어요. 다른 기기에 코드 창이 열려 있나요? 계속 찾는 중…',
  'Diesen Code hast du selbst eröffnet. Er gehört auf das andere Gerät.': '이 코드는 내가 만든 거예요. 다른 기기에 넣어야 해요.',
  'Spiel mit mir Bubble Crush! Code: {0}': '나랑 Bubble Crush 같이 하자! 코드: {0}', 'Die Einladung ist kopiert. Füge sie in eine Nachricht ein.': '초대를 복사했어요. 메시지에 붙여 넣으세요.',
  'Das Teilen geht hier nicht. Sag deinem Mitspieler einfach den Code.': '여기서는 공유할 수 없어요. 친구에게 코드를 알려 주세요.',
  'Zu zweit': '둘이서 하기', 'Zu zweit spielen': '둘이서 하기', 'Code': '코드', 'Verbinden': '연결', 'Spiel eröffnen': '게임 만들기', 'Mitspielen': '같이 하기', 'Allein weiterspielen': '혼자 계속하기',
  'Gib den Code ein, der auf dem anderen Gerät steht.': '다른 기기에 보이는 코드를 넣으세요.',
  'Verbinde …': '연결하는 중…', 'Verbunden! Dein Mitspieler startet gleich das Spiel.': '연결됐어요! 친구가 곧 게임을 시작해요.', 'Verbunden! Es kann losgehen.': '연결됐어요! 이제 시작할 수 있어요.',
  'Die Verbindung ist weg. Dein Mitspieler kann mit dem Code {0} wieder dazukommen.': '연결이 끊겼어요. 친구가 코드 {0}(으)로 다시 들어올 수 있어요.',
  'Die Verbindung ist weg. Ich versuche es weiter …': '연결이 끊겼어요. 다시 연결하는 중…', 'Dein Mitspieler hat aufgehört.': '친구가 그만두었어요.',
  'Keine Verbindung. Bist du online?': '연결할 수 없어요. 인터넷에 연결되어 있나요?',
  'Ihr habt verschiedene Versionen des Spiels. Aktualisiert es auf beiden Geräten.': '두 기기의 게임 버전이 달라요. 두 기기 모두 업데이트하세요.',
  'An einer Tastatur': '키보드 하나로', 'Ihr sitzt zusammen an einer Tastatur:': '키보드 하나를 함께 써요:',
  'Otter 1, rotes Halstuch': '수달 1, 빨간 목도리', 'Laufen: A und D. Springen: W. Pusten: Leertaste oder S. Kraft: E.': '이동: A와 D. 점프: W. 불기: 스페이스바 또는 S. 파워: E.',
  'Otter 2, blaues Halstuch': '수달 2, 파란 목도리', 'Laufen: Pfeil links und rechts. Springen: Pfeil hoch. Pusten: Enter oder Pfeil runter. Kraft: Rücktaste.': '이동: 왼쪽, 오른쪽 방향키. 점프: 위쪽 방향키. 불기: 엔터 또는 아래쪽 방향키. 파워: 백스페이스.',
  'Gamepads gehen auch. Ein einzelnes steuert Otter 2.': '게임패드도 돼요. 하나만 있으면 수달 2를 움직여요.',
  'Ein Otter ist raus!': '수달 한 마리의 하트가 다 떨어졌어요!', 'Herzen von Otter 2': '수달 2의 하트',
  'Du': '나', 'Herzen deines Mitspielers': '친구의 하트', 'Du bist raus!': '하트가 다 떨어졌어요!', 'Dein Mitspieler ist raus!': '친구의 하트가 다 떨어졌어요!',
  'Ein Extraherz bringt dich zurück': '추가 하트를 얻으면 다시 돌아와요', 'Ein Extraherz bringt ihn zurück': '추가 하트를 얻으면 친구가 돌아와요', 'Wieder da!': '돌아왔어요!',
  'Dein Mitspieler startet die nächste Runde.': '친구가 다음 판을 시작해요.',
  'Ihr braucht zwei Geräte mit Internet. Einer tippt auf Zu zweit und eröffnet das Spiel, der andere gibt den Code ein. Am PC könnt ihr auch zusammen an einer Tastatur spielen. Jeder hat eigene Herzen, Punkte, Kräfte und Buchstaben gehören euch gemeinsam. Hat einer keine Herzen mehr, bringt ihn ein Extraherz zurück. Sonst ist er im nächsten Raum mit einem Herz wieder dabei.': '인터넷에 연결된 기기 두 대가 필요해요. 한 사람이 "둘이서 하기"를 눌러 게임을 만들고, 다른 사람이 코드를 넣어요. PC에서는 키보드 하나로 같이 할 수도 있어요. 하트는 각자 따로 있고, 점수와 파워와 글자는 함께 모아요. 하트가 다 떨어진 사람은 추가 하트를 얻으면 돌아와요. 아니면 다음 방에서 하트 하나로 다시 시작해요.',
  // Meldungen im Raum
  '{0} in einer Blase': '한 방울에 {0}마리', 'Springen halten: weiter hüpfen': '점프를 누르고 있으면 계속 튀어요', 'Geheimraum!': '비밀의 방!',
  'Spring an der Wand und halte Pusten:': '벽 옆에서 점프하고 불기를 누르고 있으면', 'Blasen tragen dich hinauf': '방울을 타고 올라갈 수 있어요',
  'Puste nicht zu viel,': '너무 많이 불면', 'sonst läuft der Zuber über': '빨래통이 넘쳐요',
  'Grrr!': '크르릉!', 'Beeil dich!': '서둘러요!', 'Alle sind jetzt wütend und schneller': '모두 화가 나서 더 빨라졌어요', 'Knack!': '빠직!',
  'Extraherz und {0} Punkte': '추가 하트와 {0}점', 'Extraherz!': '추가 하트!', 'für {0} Punkte': '{0}점 달성', 'Alles gesammelt!': '모두 모았어요!', '{0} extra': '보너스 {0}점',
  'Super! Jetzt die nächste Farbe': '잘했어요! 이제 다음 색', 'Das war die falsche Farbe': '색 순서가 틀렸어요', 'Hol dir die Truhe!': '상자를 가지러 가요!',
  'Schatz!': '보물!', '{0} Punkte und eine Kraft': '{0}점과 파워 하나', 'Kette {0}': '연쇄 {0}', 'Noch nicht dran!': '아직 차례가 아니에요!', 'Übergelaufen!': '넘쳤어요!',
  'Sparsam gepustet: {0} extra': '아껴 불었어요: 보너스 {0}점', '{0} aufgehoben': '{0} 간직했어요', 'Pusten schießt Feuer': '불기를 누르면 불꽃이 나가요', 'Gilt für den ganzen Raum': '이 방이 끝날 때까지 계속돼요',
  'Feuer!': '불꽃!', 'Pusten schießt auf den Endgegner': '불기를 누르면 보스에게 쏴요', 'Eingeschäumt!': '거품에 갇혔어요!', 'Spring hinein!': '뛰어들어요!',
  'Neuer Startpunkt: Raum {0}': '새 시작 지점: {0}번 방', 'Welt {0} geschafft!': '세계 {0} 클리어!', 'Hui!': '휘리릭!', 'Weiter geht es!': '계속 가요!', 'Sauber!': '깨끗해요!',
  // Werkzeuge
  'Schaumdüse': '거품 분사기', 'Ein rasend schneller Blasenstrom': '방울이 엄청 빠르게 쏟아져요',
  'Schaumbombe': '거품 폭탄', 'Steckt alle Wesen auf einmal in Blasen': '모든 몬스터를 한 번에 방울에 가둬요',
  'Flinke Pfoten': '날쌘 발', 'Schneller laufen, höher springen': '더 빨리 달리고 더 높이 뛰어요',
  'Große Reichweite': '멀리 불기', 'Blasen fliegen weiter und schneller': '방울이 더 멀리, 더 빨리 날아가요',
  'Frostuhr': '얼음 시계', 'Alle Wesen frieren ein, Berühren räumt sie weg': '모든 몬스터가 얼어요. 닿으면 사라져요',
  'Extraherz': '추가 하트', 'Ein Herz mehr, höchstens fünf': '하트 하나 더, 최대 다섯 개',
  'Magnet': '자석', 'Volle Blasen ziehen sich von überall an': '몬스터가 든 방울들이 서로 끌어당겨요',
  'Heißer Dampf': '뜨거운 증기', 'Dampfstöße fegen durch den ganzen Raum': '증기가 온 방을 휩쓸어요',
  'Wasserkanne': '물뿌리개', 'Eine Flut spült von oben durch den Raum': '위에서 물이 쏟아져 방을 씻어 내요',
  'Schirm': '우산', 'Trägt dich zwei Räume weiter': '방 두 개를 건너뛰어요',
  'Goldring': '금반지', 'Punkte für jeden Sprung und jede Blase': '점프하고 방울을 불 때마다 점수를 얻어요',
  'Gewitterlampe': '번개 램프', 'Ein Blitz trifft jedes freie Wesen': '방울 밖의 모든 몬스터에게 번개가 쳐요',
  'Zaubertrank': '마법 물약', 'Es regnet Schätze, sammle alle für 1.000 extra': '보물 비가 내려요. 다 모으면 보너스 1,000점',
  'Wunderlaterne': '요술 등불', 'Schaumdüse, Große Reichweite und Flinke Pfoten zugleich': '거품 분사기, 멀리 불기, 날쌘 발을 한꺼번에',
  'Sprungfedern': '용수철 신발', 'Viel höher und weiter springen': '훨씬 더 높이, 더 멀리 뛰어요',
  // Monster
  'Krümel': '부스러기', 'läuft herum und springt': '돌아다니며 뛰어요',
  'Klecks': '얼룩이', 'macht große Sätze auf dich zu': '나를 향해 크게 뛰어와요',
  'Spucker': '퉤퉤이', 'bleibt stehen und spuckt Matsch, Blasen fangen ihn ab': '멈춰 서서 진흙을 뱉어요. 방울로 막을 수 있어요',
  'Fluse': '보풀이', 'fliegt schräg durch den Raum': '방을 비스듬히 날아다녀요',
  'Glutkopf': '불머리', 'lodert auf und lässt eine Flamme fallen, die durch alles hindurchgeht': '활활 타오르다가 불꽃을 떨어뜨려요. 불꽃은 무엇이든 뚫고 지나가요',
  'Panzerling': '딱딱이', 'braucht zwei Blasen: Die erste knackt den Panzer, die zweite fängt ihn': '방울이 두 개 필요해요. 첫 번째는 껍데기를 깨고, 두 번째는 가둬요',
  // Welten und Räume
  'Waschküche': '빨래방', 'Rohrkeller': '배관 지하실', 'Kesselhaus': '보일러실', 'Spukwäscherei': '유령 세탁소', 'Drachentempel': '용의 사원',
  'Erste Wäsche': '첫 빨래', 'Der lange Balken': '기다란 들보', 'Umluft': '빙글빙글 바람', 'Die große Tasse': '커다란 찻잔', 'Kreuz und quer': '이리저리',
  'Unter Strom': '찌릿찌릿', 'Hoch hinaus': '높이 더 높이', 'Schornsteine': '굴뚝', 'Der Regenschirm': '비 오는 날의 우산', 'Der Klumpen': '때 덩어리',
  'Rohrbruch': '터진 배관', 'Die Quietscheente': '고무 오리', 'Blasenaufzug': '방울 엘리베이터', 'Seifenpyramide': '비누 피라미드', 'Fließband': '컨베이어 벨트',
  'Zwei Türme': '두 개의 탑', 'Sanduhr': '모래시계', 'Irrgarten': '미로', 'Die Krone': '왕관', 'Der Blubberkönig': '뽀글뽀글 대왕',
  'Ventile': '밸브', 'Dampfwalze': '증기 롤러', 'Druckluft': '압축 공기', 'Zahnräder': '톱니바퀴', 'Kohlenkeller': '석탄 창고',
  'Zickzackrohr': '지그재그 배관', 'Überdruck': '터질 듯한 압력', 'Die Feuertreppe': '비상계단', 'Zisch und Zasch': '치익이와 촤악이',
  'Laken im Wind': '바람에 날리는 이불', 'Mondsichel': '초승달', 'Spiegelsaal': '거울의 방', 'Schlafende Kessel': '잠자는 보일러', 'Geheimgang': '비밀 통로',
  'Nachtwind': '밤바람', 'Flusenkeller': '보풀 지하실', 'Mangelwalze': '다림질 롤러', 'Geisterstunde': '유령의 시간', 'Das Waschgespenst': '빨래 유령',
  'Tempeltor': '사원의 문', 'Laternenfest': '등불 축제', 'Bambuswald': '대나무 숲', 'Drachenboot': '용머리 배', 'Steingarten': '돌 정원',
  'Wolkenleiter': '구름 사다리', 'Perlentaucher': '진주 잠수부', 'Tausend Stufen': '천 개의 계단', 'Vor dem Thron': '왕좌 앞에서', 'Der Nebeldrache': '안개 용',
  'Geheime Schatzkammer': '비밀 보물 창고',
};

let lang = 'de';
export const current = () => lang;
export const setLang = (l) => { lang = l in LANGS ? l : 'de'; };
/** Gewählte Sprache; ohne Wahl Koreanisch auf koreanisch eingestellten Geräten, sonst Deutsch. */
export const pickLang = (chosen, device = '') => (chosen in LANGS ? chosen : /^ko\b/i.test(device) ? 'ko' : 'de');
/** Deutscher Text in der gewählten Sprache; {0}, {1} … sind Platzhalter. */
export const t = (text, ...values) => ((lang === 'ko' && KO[text]) || text).replace(/\{(\d)\}/g, (_, i) => values[i]);
export const num = (n) => n.toLocaleString(lang === 'ko' ? 'ko-KR' : 'de-DE');

/** Feste Texte der Seite übersetzen. Merkt sich beim ersten Mal die deutschen Fassungen. */
let fixed = null;
export function translatePage(doc) {
  if (!fixed) {
    fixed = [];
    const walk = doc.createTreeWalker(doc.body, 4); // 4: nur Textknoten
    for (let n; (n = walk.nextNode());) { const de = n.data.trim(); if (de in KO) fixed.push((s) => { n.data = n.data.replace(n.data.trim(), () => s); }, de); }
    for (const a of ['title', 'aria-label']) for (const el of doc.querySelectorAll(`[${a}]`)) if (el.getAttribute(a) in KO) fixed.push((s) => el.setAttribute(a, s), el.getAttribute(a));
  }
  for (let i = 0; i < fixed.length; i += 2) fixed[i](t(fixed[i + 1]));
  doc.documentElement.lang = lang;
}
