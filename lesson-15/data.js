const titles=['Как сказать «не делал»?','Морская прогулка','На берегу','Ещё одно фото','Где лодка?','Без огня','Кто добыл ужин?','Ночь на острове','Неожиданный гость','За пальмами','Наконец-то отпуск','Проверка слов','Разговор с Лапишем']
const dict=['help помогать|open открывать|play играть|smile улыбаться|Brad Брэд|Angelina Анджелина',
'boat лодка|sea море|island остров|an island остров|beach пляж|swim плавать|yesterday вчера|stop останавливаться|jump прыгать|cat кошка|the cat кошка|they они|he он|she она|I я',
'walk идти пешком|jump прыгать|cat кошка|on на|together вместе',
'photo фотография|and и|yes да|no нет|look at the cat посмотри на кошку|smile улыбнись|look смотреть|see видеть|again снова|for для|at у, на|look at посмотри на|a photo for the cat фото для кошки|into внутрь|our наш, наша|beautiful красивый|meow мяу',
'phone телефон|catch поймать|my мой|what что|in в|your твой, твоя|can you call можешь позвонить|call звонить|work работать|can мочь, уметь|where где|here здесь|it это, он, она (о предмете)|yes да|no нет|oh ой',
'fire огонь|make делать|make a fire развести костёр|try пытаться|wood древесина|wait ждать',
'hungry голодный|her её|stop for food остановиться поесть|food еда|fish рыба|big большой|catch ловить|want хотеть|too тоже|her её|she has у неё есть|look посмотри|what что|for для|and и|my мой, моя',
'have иметь|has у него или у неё есть|sleep спать|now сейчас|sleeping спит сейчас|big большой|tired уставший|happy счастливый|eat есть, кушать|at home дома',
'waiter официант|water вода|milk молоко|hello здравствуйте|please пожалуйста|thank you спасибо|two два|who кто',
'hotel отель|near рядом с|this этот, это|small маленький|your ваш, ваша|a room номер в отеле|room комната, номер',
'plane самолёт|seat кресло|usually обычно|yesterday вчера|like любить, нравиться',
'','hi привет|right верно|well done молодец|I do да, если спрашивают Do you…|I do not нет, если спрашивают Do you…|me too я тоже|you ты|do you like тебе нравится|do you want ты хочешь|can I have a fish можно мне рыбку|can I можно мне']
const rules=[['I played.','Я играл.'],["I didn't play.",'Я не играл.'],['He helped.','Он помог.'],["He didn't help.",'Он не помог.'],['She smiled.','Она улыбнулась.'],["She didn't smile.",'Она не улыбнулась.']]
const lines={
3:["А Look! The sea!","Б Beautiful!","А A photo?","Б Yes!","А Smile!","К Meow!","А Again!","Б Again?","К Meow! Meow!","А Look at the cat!","Б A photo for the cat?","К Meow!"],
4:["Б Where is our boat?","А Our boat?","Б Look!","А Oh, no!","Б Stop! Stop!","А Brad!","Б What?","А The boat is in the sea!","Б Where is your phone?","А Here!","Б Can you call?","А No. My phone didn't work.","К Meow!"],
6:["Б I am hungry.","А I am hungry too.","Б We didn't stop for food.","А Where is the cat?","Б I didn't see her.","А Look!","Б A fish!","А A big fish!","Б The cat didn't wait!","А Did you catch a fish?","Б No, I didn't.","А Did the cat help?","Б Yes, she did!","К Meow!"],
7:["Н Brad and Angelina are on an island.","Н They are tired.","Н Brad didn't make a fire.","Н Angelina didn't call.","Н They didn't eat.","Н Brad is hungry.","Н The cat is happy.","Н She has a big fish.","Н Now the cat is sleeping."],
8:["О Hello!","А Hello?","Б Who are you?","О I am a waiter.","Б A waiter?","О Yes! Water?","А Yes, please.","О Water for you too?","Б Yes, thank you.","О Fish for the cat?","К Meow!","Б The cat has a fish!"],
9:["О Look! A hotel!","Б A hotel?","А Here?","О Yes, here!","А We didn't see it!","Б Is it near the beach?","О Yes!","Б A small hotel?","О No. A big hotel!","А Brad, look!","Б A room for two, please.","К Meow!","Б And a room for the cat!"]
}
const tasks={
1:[['Брэд не плавал.',"Brad didn't __.",'swim','swims','swimming'],['Кошка не прыгала.',"The cat didn't __.",'jump','jumped','jumps'],['Они не остановились.',"They didn't __.",'stop','stops','stopping'],['Я не играл.',"I didn't __.",'play','played','plays'],['Она не помогла.',"She didn't __.",'help','helped','helps']],
2:[['Brad smiled.',"Brad didn't smile.",'smiled'],['Angelina walked.',"Angelina didn't walk.",'walked'],['The cat jumped.',"The cat didn't jump.",'jumped'],['They stopped.',"They didn't stop.",'stopped'],['Brad helped Angelina.',"Brad didn't help Angelina.",'helped']],
3:[['Did Brad see the boat?','No, he didn’t.','Yes, he did.'],['Did Angelina smile?','Yes, she did.','No, she didn’t.'],['Did the cat see the boat?','Yes, she did.','No, she didn’t.'],['Did Brad and Angelina swim?','No, they didn’t.','Yes, they did.'],['Did the cat jump into the boat?','No, she didn’t.','Yes, she did.']],
4:[['Did Brad see the boat?', 'Yes, he did.',"didn't"],['Did the phone work?', "No, it didn't.",'did'],['Did Angelina call?', "No, she didn't.",'did'],['Did they catch the boat?', "No, they didn't.",'did'],['Did the cat swim?', "No, she didn't.",'did']],
5:[["Brad didn't helped Angelina.",'helped','help','helps','helping'],["They didn't walked.",'walked','walk','walking','walks'],["She didn't smiled.",'smiled','smile','smiles','smiling'],["He didn't opened it.",'opened','open','opens','opening'],["The cat didn't jumped.",'jumped','jump','jumps','jumping']],
6:[['Брэд · Мы не остановились, чтобы поесть.','We __ stop for food.',"didn't",'do','are'],['Брэд · Я её не видел.',"I didn't __ her.",'see','sees','seeing'],['Брэд · Кошка не стала ждать!',"The cat didn't __!",'wait','waited','waits'],['Брэд · Нет, я не поймал.','No, I __.',"didn't",'did','am'],['Брэд · Да, она помогла!','Yes, she __!','did',"didn't",'is']],
7:[['Где Брэд и Анджелина?','На острове','остров'],['Брэд развёл костёр?','Нет','нет|не разв|не смог'],['Анджелина позвонила?','Нет','нет|не позвон|не звони'],['Кто голоден по тексту?','Брэд','брэд|бред'],['Что есть у кошки?','Большая рыба','рыб'],['Что делает кошка сейчас?','Спит','спит|спала|дремлет']],
8:[['Кто подошёл к героям?','A waiter','Brad','Angelina'],['Что предложили Анджелине?','Water','Milk','Fish'],['Брэд тоже захотел воды?','Yes','No'],['Что предложили кошке?','Fish','Water','Milk'],['У кого уже есть рыба?','The cat','Brad','The waiter']],
9:[['Мы не видели отель.',"We didn't see the hotel."],['Брэд не развёл костёр.',"Brad didn't make a fire."],['Анджелина не позвонила.',"Angelina didn't call."],['Они не играли.',"They didn't play."],['Кошка не стала ждать.',"The cat didn't wait."]],
10:[['Обычно Брэд ест рыбу.','Brad usually __ fish.','eats','eat','eating'],['Брэд сейчас улыбается.','Brad is __ now.','smiling','smile','smiled'],['Вчера Брэд помог Анджелине.','Yesterday Brad __ Angelina.','helped','help','helping'],['Они не видели отель.',"They didn't __ the hotel.",'see','sees','seeing'],['Кошка ела рыбу?','Did the cat __ fish?','eat','eats','eating'],['Обычно она спит дома.','She usually __ at home.','sleeps','sleep','sleeping'],['Сейчас они играют.','They are __ now.','playing','play','played'],['Вчера она улыбнулась.','Yesterday she __.','smiled','smiles','smiling'],['Он не плавал.',"He didn't __.",'swim','swims','swimming'],['Они помогли?','__ they help?','Did','Are','Is']],
11:[['island','остров','море','лодка'],['beach','пляж','отель','огонь'],['fire','огонь','вода','рыба'],['boat','лодка','остров','номер'],['waiter','официант','телефон','кошка'],['море','sea','see','seat'],['отель','hotel','home','room'],['телефон','phone','photo','plane'],['ждать','wait','walk','want'],['плавать','swim','smile','stop'],['Мы на острове.','We are on an __.','island','hotel','boat'],['Они не развели костёр.',"They didn't make a __.",'fire','fish','cat'],['Кошка не поймала рыбу.',"The cat didn't __ a fish.",'catch','call','wait'],['Он не остановился.',"He didn't __.",'stop','eat','help'],['Телефон не работал.',"The phone didn't __.",'work','smile','swim']]
}
const chat=[
['Did they see the boat?','Они заметили лодку во время селфи?', "No, they didn't.",'no','they','Right!'],
['Did Brad make a fire?','Брэд развёл костёр?', "No, he didn't.",'no','he','Right!'],
['Did the cat catch a fish?','Кошка поймала рыбу?','Yes, she did.','yes','she','A big fish!'],
['Did Angelina call?','Анджелина позвонила?', "No, she didn't.",'no','she','Right!'],
['Did they eat?', 'Они поели у шалаша?', "No, they didn't.",'no','they','Right!'],
['Do you like the sea?','Тебе нравится море?','Yes, I do. / No, I do not.','either','i',''],
['Do you want a fish?','Хочешь рыбку?','Yes, I do. / No, I do not.','either','i',''],
['Can I have a fish?','Можно мне рыбку?','Yes. / No.','either','you','']]
