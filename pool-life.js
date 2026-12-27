// pool-life.js: the living part of the Levagood Pool page.
// leva runs the place on his own. He watches the water, decides what needs doing, and goes and does it.
// Ari the beagle, Em and Mel share the deck with him, and everybody learns from everybody.
// pool.html hands over its canvases and the leva object with PoolLife.init(api), then calls
// PoolLife.step(dt) and PoolLife.drawCast() once a frame. The chat (leva-chat.js) talks to leva through PoolLife too.
(function(){
  'use strict';

  var DECK_RLE = "1427,a,2,a,1,a,2,9,2,4,1,8,2,7,1,a,2,a,104,35,2,4,1,8,2,1f,fe,3b,1,13,18,3,fb,a,1c,e,5,5,1,13,18,3,f8,d,1c,e,5,5,1,1,f,3,1a,1,f4,11,1c,18,1,1,f,3,1a,1,f2,13,1c,18,1,1,f,3,1a,1,f0,15,6,1,d,1,8,17,1,1,f,3,1a,1,ed,18,7,1,d,1,7,17,1,1,f,3,1a,1,eb,1a,4,1,2,1,a,1,2,1,6,1,1,16,1,1,f,3,1a,1,e9,7,5,10,5,2,c,2,9,16,1,1,11,1,102,9,6,f,1d,17,1,1,f,3,1a,1,e5,3,5,3,6,f,1c,1,1,15,2,1,f,3,1a,1,e4,4,5,3,6,f,1c,17,2,1,f,3,1a,1,e5,3,5,3,6,f,1d,17,1,1,f,3,1a,1,e5,3,5,3,6,f,1d,17,1,1,f,3,1a,1,df,1,5,3,5,3,6,4,4,7,1c,1,1,16,1,1,11,1,1a,1,de,2,5,3,5,3,6,2,8,5,1d,17,1,1,12,1b,de,2,5,3,5,3,6,1,a,4,1d,17,1,1,12,14,4,3,de,2,5,3,5,3,6,1,b,3,1c,1,1,16,1,3,1,b,3,15,4,3,de,2,5,3,5,3,12,3,1c,18,1,3,1,b,1,17,4,3,de,2,5,3,5,8,d,3,1d,17,1,2,9,1c,4,3,de,2,6,2,6,8,e,1,1e,16,1,2,a,1c,3,3,d6,2,6,2,5,11,c,6,2,1,1,1,1,1,2,1,1,1,1,1,2,1,1,1,1,1,2,1,1,1,1,16,1,2,9,23,d5,3,6,2,5,12,b,6,1,1,1,1,2,1,1,1,1,1,2,1,1,1,4,1,1,1,1,1,1,16,2,2,9,22,d5,4,6,19,b,36,2,2,9,22,d4,5,6,1a,8,1,1,37,1,2,9,23,d2,b,1,1c,4,3,1,37,1,2,9,23,d1,30,1,37,1,2,9,23,d0,31,1,37,1,2,9,23,d0,69,1,2,9,23,cf,69,2,2,a,a,2,a,2,a,ce,6a,2f,8,c6,88,7,9,1,9,c5,5f,4,26,7,9,1,9,c4,60,5,25,7,9,1,9,c4,60,5,25,7,9,1,9,c3,17,7,43,5,25,7,9,1,9,c2,18,7,6d,7,9,1,9,c2,18,2,3,2,7d,1,9,c1,19,2,3,2,1,1,7b,1,9,c1,19,2,3,2,1,1,1,2,2,4,b,2,2,4,18,2,2,4,3f,1,9,c0,1a,7,1,1,1,2,2,1,1,1,c,2,2,2,1,1,18,2,2,1,1,1,19,6,21,1,9,bf,1b,7,1,4,2,1,1,1,d,1,2,1,2,1,19,1,2,1,1,1,19,6,21,1,9,be,24,1,54,2,2,2,21,1,9,be,12,1b,b,2e,13,2,2,2,21,1,9,bd,b,1,7,2,2,2,2,2,2,2,2,2,2,2,2,3,b,1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,13,9,1e,1,9,bd,d,1,5,1b,b,1,1,2a,1,1,13,6,21,1,9,bc,14,1,1,17,1,1,b,2e,3a,1,9,bc,14,1,1,17,1,1,b,2e,3a,1,9,bb,15,1b,b,1,1,2a,1,1,3a,1,9,bb,15,1b,8,35,36,1,9,ba,16,1,1,17,1,1,8,35,36,1,9,ba,f,20,1,1,8,1,3,1,1,2b,3,1,36,1,9,b9,10,22,8,1,4,2a,1,1,3,1,b,4,27,1,9,b9,10,22,8,35,b,3,1,5,22,1,9,b8,11,20,1,1,b,2e,f,1,1,3,2,5,1f,1,9,b8,18,1,1,17,1,1,b,2e,f,1,1,7,2,3,1d,1,9,b8,18,1b,b,1,1,2a,1,1,f,b,2,3,1b,1,5,bb,19,1b,b,1,1,2a,1,1,f,11,1a,1,5,bb,19,1,1,17,1,1,b,2e,f,1,1,11,18,1,5,ba,1a,1,1,17,1,1,b,2e,f,1,1,f,1,2,17,1,5,ba,1a,1b,b,1,1,2a,1,1,f,15,16,1,5,ba,1a,1b,b,1,1,2a,1,1,f,13,1,2,15,1,5,ba,1a,1,1,17,1,1,b,2e,f,1,1,15,14,1,5,ba,10,7,3,1,1,17,1,1,b,2e,f,1,1,13,1,2,13,1,5,b9,d,29,b,1,1,2a,1,1,f,19,12,1,5,b9,11,25,b,1,1,2a,1,1,f,17,1,1,12,1,5,b8,12,23,1,1,b,2e,f,1,1,18,11,1,5,b8,e,27,1,1,b,2e,f,1,1,19,10,1,5,b8,12,7,2,2,1,19,b,1,1,2a,1,1,f,1b,10,1,5,b8,1c,1,1,19,b,1,1,2a,1,1,f,1c,f,1,2,ba,1d,1,1,17,1,1,b,2e,f,1,1,18,1,2,e,1,2,1,6,b3,1d,1,1,17,1,1,b,2e,f,1,1,1b,e,1,2,1,6,b3,1d,1b,b,1,1,2a,1,1,f,1b,1,1,e,1,2,1,6,b3,1d,1b,b,1,1,2a,1,1,f,1c,1,1,d,1,2,ba,1d,1,1,17,1,1,b,2e,f,1,1,1c,d,1,2,b9,1e,1,1,17,1,1,b,2e,f,1,1,1d,c,1,2,1,6,b2,14,7,3,1b,b,1,1,2a,1,1,f,1f,c,1,2,1,6,b2,10,29,b,1,1,2a,1,1,f,1f,c,1,2,1,6,b2,14,23,1,1,6,33,f,1,1,1b,1,2,b,1,2,1,6,b2,14,23,1,1,6,33,f,1,1,1c,1,1,b,1,2,1,6,b2,10,29,6,6,1,2a,1,1,f,20,b,1,2,1,6,b2,14,7,3,1,1,19,6,6,1,2a,1,1,f,20,b,1,2,1,6,b2,6,b,d,1,1,17,1,1,6,33,f,1,1,1c,1,1,b,1,2,1,6,b1,7,b,d,1,1,17,1,1,6,33,f,1,1,1c,1,1,b,1,2,1,6,b1,7,b,d,1b,6,6,1,2a,1,1,f,1f,1,1,a,1,2,1,6,b2,6,b,d,1b,6,6,1,2a,1,1,f,1f,1,1,a,1,2,1,6,b2,6,b,d,1,1,17,1,1,6,33,f,1,1,1f,a,1,2,1,6,b1,d,1,11,1,1,17,1,1,6,33,f,1,1,1f,a,1,2,1,6,b1,1f,1b,6,6,1,2a,1,1,f,1f,1,1,a,1,2,1,6,b1,1f,1b,6,6,1,2a,1,1,f,1f,1,1,a,1,2,b8,18,20,1,1,6,33,f,1,1,1f,a,1,8,b2,18,20,1,1,6,33,f,1,1,1f,a,1,8,b2,18,22,6,6,1,2c,f,1f,1,1,a,1,8,b2,18,22,6,6,1,2a,1,1,f,20,b,1,8,b2,1f,1,1,1d,2,33,f,1,1,1c,1,1,b,1,8,b2,8,c,b,1,1,1d,2,33,f,1,1,1c,1,1,b,1,8,b2,8,c,b,1b,3,1,7,1,1,2c,f,20,b,1,8,b3,7,c,b,1b,3,1,2,6,1,2c,f,20,b,1,8,b3,7,c,b,1,1,1d,2,33,f,1,1,1b,1,2,b,1,8,b3,7,c,b,1,1,17,1,1,6,33,f,1,1,1b,1,1,c,1,8,b3,c,1,11,2,2,2,2,2,2,2,2,2,2,2,2,3,6,6,1,2a,1,1,f,1f,c,1,8,b3,1e,1b,b,1,1,2c,f,1f,c,1,8,b3,10,7,2d,2e,f,1,1,1c,d,1,9,b2,10,7,2d,2e,f,1,1,1c,d,1,9,b2,10,7,11,7,15,1,1,2a,1,1,f,1b,1,1,e,1,9,b3,f,7,11,7,15,1,1,2a,1,1,f,1b,1,1,e,1,9,b3,f,7,11,2,3,2,15,2e,f,1,1,18,1,2,e,1,9,b3,f,7,11,2,3,2,1,1,13,2e,f,1,1,18,1,1,f,1,9,b4,7,b,14,7,1,1,13,1,1,2a,1,1,f,1b,10,1,9,b4,7,b,14,7,1,1,13,1,1,2a,1,1,f,18,1,2,10,1,9,b4,7,b,1c,1,a,7,2,2e,f,1,1,18,11,1,9,b4,7,b,1c,1,a,7,2,2e,f,1,1,17,12,1,9,b4,7,b,1c,1,a,2,3,2,2,1,1,2a,1,1,f,19,12,1,9,b4,a,1,2e,2,3,2,2,1,1,2a,1,1,f,18,13,1,9,b5,38,7,2,2e,f,1,1,15,14,1,9,b5,38,7,2,2e,f,1,1,14,15,1,9,b5,3b,7,1,2a,1,1,f,15,16,1,9,b5,41,1,1,2a,1,1,f,14,17,1,9,b6,11,4,2b,2e,f,1,1,11,18,1,9,b6,f,8,29,2e,f,1,1,b,2,2,1a,1,9,b7,d,a,28,1,1,2a,1,1,f,b,2,3,1b,1,9,b7,5,12,28,1,1,2a,1,1,f,8,1,5,1d,1,9,b7,5,13,27,2e,f,1,1,3,2,5,1f,1,9,b8,4,13,24,35,b,1,2,6,22,1,9,b8,4,13,24,35,b,4,27,1,9,b8,4,13,24,1,4,2a,1,1,3,1,36,1,9,b9,5,1,5,a,25,1,3,1,1,2b,3,1,36,1,9,b9,b,a,25,35,c,2,1,1,2,a,1,1,18,1,9,ba,b,c,25,1,1,2a,1,1,10,4,2,2,1,3,1,5,18,1,9,ba,d,4,2b,1,1,2a,1,1,10,4,2,c,22,bb,e,3,2a,2e,44,bb,d,5,29,2e,44,bc,3a,1,1,2a,1,1,26,4,2,c,c,bc,3a,1,1,2a,1,1,26,4,2,1,1,8,1,1,c,bd,1,b,2d,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,26,2,1,1,3,b,c,bd,1,b,2d,2e,2f,4,9,1,7,c9,97,1,7,c9,9f,c9,2e,2,2,4,18,2,2,4,49,c0,37,2,2,2,1,1,18,2,2,1,1,1,4a,c0,37,2,2,1,2,1,18,2,2,1,1,1,4a,c2,a6,c2,3,b,20,2,76,c2,3,b,1f,4,75,c3,2,b,1e,6,74,c4,1,b,1e,6,74,c4,1,b,1f,4,75,c6,4,5,21,2,6e,1,7,c6,5,4,99,c7,4,4,92,cf,3,c,8a,d0,3,1,2,8,8a,d0,3,c,89,d2,1,b,8a,d2,1,b,7,5,3,5,3,5,3,5,3,5,5e,d3,a,1,7,5,3,5,3,5,3,5,3,5,5e,d4,11,5,3,5,3,5,3,5,3,5,5e,d5,10,5,3,5,3,5,3,5,3,5,5e,d8,d,5,3,5,3,5,3,5,3,5,5e,d8,d,5,3,5,3,5,3,5,3,5,5e,d9,c,5,3,5,3,5,3,5,3,5,5e,da,b,5,3,5,3,5,3,5,3,5,5e,db,a,5,3,5,3,5,3,5,3,5,5e,dc,9,5,3,5,3,5,3,5,3,5,5d,df,7,6,2,e,2,6,2,6,5c,e0,a,1,6,8,9,1,66,e1,e,a,6f,e2,d,a,6f,e4,a,c,6d,e6,9,c,6e,e7,7,c,6e,e9,5,c,6e,ec,3,a,6f,ed,2,a,6f,ef,1,8,70,f6,71,fc,65,5,2,f9,68,5,3,fb,1,1,6b,fe,69,104,64,10d,4,2,a,1,a,2,a,1,a,2,a,1,a,2,a,1,6,1175";
  var WATER_RLE = "5775,15,11,28,11a,15,11,28,11a,15,11,28,11a,15,12,26,11b,15,12,26,122,e,12,26,122,e,12,26,122,e,12,26,122,e,11,28,11a,15,11,28,11a,15,11,28,15,5,100,15,11,28,15,8,fd,15,11,28,15,a,fb,15,11,28,15,b,fa,15,11,28,15,d,f8,15,11,28,15,e,f7,15,11,28,15,f,f6,15,11,28,15,10,ff,b,11,28,15,11,fe,b,11,28,15,12,fd,b,11,28,15,13,fc,b,11,28,15,14,f1,15,11,28,15,15,f0,15,11,28,15,15,f0,15,11,28,15,5,2,f,ef,15,11,28,15,5,2,f,ef,15,11,28,15,5,2,10,ee,15,11,28,15,5,2,10,ee,15,11,28,15,5,2,11,ed,15,11,28,15,5,2,11,ed,15,11,28,15,5,2,12,f6,b,11,28,15,5,2,12,f6,b,4e,5,2,12,f6,b,11,1,1,25,16,5,2,13,f5,b,11,1,3c,5,2,13,eb,15,11,1,1,25,16,5,2,13,eb,15,12,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,17,5,2,13,eb,15,15,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,17,5,2,13,eb,15,11,1,3c,d,6,8,ea,15,11,1,1,25,16,c,8,7,ea,15,11,28,15,b,a,6,ea,15,12,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,14,b,a,6,ea,15,11,1,1,25,16,b,a,6,ea,15,11,1,3c,b,a,1,1,4,f1,e,11,1,1,25,16,b,b,5,f1,e,12,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,17,b,a,1,1,4,f1,e,12,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,17,c,8,1,2,4,f1,e,11,1,1,25,16,d,6,1,1,5,eb,14,12,1,3c,15,1,4,eb,14,12,1,1,25,16,1a,eb,14,13,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,17,1a,eb,14,16,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,17,1a,eb,14,12,1,3c,19,112,1,1,25,16,19,112,28,15,19,14f,18,113,28,15,18,113,28,15,17,114,28,15,17,114,28,15,16,115,28,15,16,115,28,15,15,116,28,15,6,4,b,116,28,15,5,6,9,117,28,15,5,7,7,118,28,15,5,7,6,119,28,15,5,7,5,11a,28,15,6,6,4,11b,28,15,8,2,5,11c,28,15,e,11d,28,15,d,11e,28,15,b,120,28,15,a,121,28,15,8,123,28,15,5,126,28,140,28,141,26,142,26,142,26,142,26,142,26,141,28,140,28,140,28,140,28,140,28,569d";
  var CAST = {"m_s0":[0,0,21,33,10,32],"m_n0":[22,0,21,33,10,32],"m_e0":[44,0,21,33,10,32],"m_w0":[66,0,21,33,10,32],"m_s1":[88,0,21,33,10,32],"m_n1":[110,0,21,33,10,32],"m_e1":[132,0,21,33,10,32],"m_w1":[154,0,21,33,10,32],"m_s":[176,0,21,33,10,32],"m_n":[198,0,21,33,10,32],"m_e":[220,0,21,33,10,32],"m_w":[0,34,21,33,10,32],"m_swim0":[22,34,23,19,11,15],"m_swim1":[46,34,23,19,11,15],"m_float":[70,34,33,21,16,10],"m_tuck":[104,34,21,27,10,25],"m_sit":[126,34,21,33,10,29],"m_wave":[148,34,21,33,10,32],"m_sg0":[170,34,21,33,10,32],"m_swimg0":[192,34,23,19,11,15],"m_sg1":[216,34,21,33,10,32],"m_swimg1":[0,68,23,19,11,15],"m_tuckg":[24,68,21,27,10,25],"mel_s0":[46,68,21,29,10,28],"mel_n0":[68,68,21,29,10,28],"mel_e0":[90,68,21,29,10,28],"mel_w0":[112,68,21,29,10,28],"mel_s1":[134,68,21,29,10,28],"mel_n1":[156,68,21,29,10,28],"mel_e1":[178,68,21,29,10,28],"mel_w1":[200,68,21,29,10,28],"mel_s":[222,68,21,29,10,28],"mel_n":[0,98,21,29,10,28],"mel_e":[22,98,21,29,10,28],"mel_w":[44,98,21,29,10,28],"mel_swim0":[66,98,23,19,11,15],"mel_swim1":[90,98,23,19,11,15],"mel_float":[114,98,33,21,16,10],"mel_tuck":[148,98,21,27,10,25],"mel_sit":[170,98,21,32,10,28],"mel_wave":[192,98,21,29,10,28],"ari_e0":[214,98,31,21,15,18],"ari_w0":[0,131,31,21,15,18],"ari_e1":[32,131,31,21,15,18],"ari_w1":[64,131,31,21,15,18],"ari_sniff_e":[96,131,31,21,15,18],"ari_sniff_w":[128,131,31,21,15,18],"ari_happy_e":[160,131,31,21,15,18],"ari_happy_w":[192,131,31,21,15,18],"ari_sit_e":[224,131,31,21,13,19],"ari_sit_w":[0,153,31,21,17,19],"ari_sleep_e":[32,153,30,17,13,15],"ari_sleep_w":[63,153,30,17,16,15],"ari_swim_e0":[94,153,31,15,18,11],"ari_swim_w0":[126,153,31,15,12,11],"ari_s0":[158,153,21,21,10,19],"ari_n0":[180,153,21,21,10,19],"ari_swim_e1":[202,153,31,15,18,11],"ari_swim_w1":[0,175,31,15,12,11],"ari_s1":[32,175,21,21,10,19],"ari_n1":[54,175,21,21,10,19],"y_s0":[0,197,21,37,10,36],"y_s1":[22,197,21,37,10,36],"y_s":[44,197,21,37,10,36],"y_n0":[66,197,21,37,10,36],"y_n1":[88,197,21,37,10,36],"y_n":[110,197,21,37,10,36],"y_e0":[132,197,21,37,10,36],"y_e1":[154,197,21,37,10,36],"y_e":[176,197,21,37,10,36],"y_w0":[198,197,21,37,10,36],"y_w1":[220,197,21,37,10,36],"y_w":[0,235,21,37,10,36],"y_wave":[22,235,21,37,10,36],"y_swim0":[44,235,23,19,11,15],"y_swim1":[68,235,23,19,11,15],"y_sit":[92,235,21,34,10,30],"y_float":[114,235,33,21,16,10],"g_s":[0,274,21,33,10,32],"g_s0":[22,274,21,34,10,33],"g_s1":[44,274,21,34,10,33],"g_n":[66,274,21,33,10,32],"g_n0":[88,274,21,34,10,33],"g_n1":[110,274,21,34,10,33],"g_e":[132,274,21,33,10,32],"g_e0":[154,274,21,33,10,32],"g_e1":[176,274,21,33,10,32],"g_w":[198,274,21,33,10,32],"g_w0":[220,274,21,33,10,32],"g_w1":[0,309,21,33,10,32],"g_wave":[22,309,21,33,10,32],"g_sit":[44,309,21,27,10,26],"g_sitn":[66,309,21,24,10,23]};
  var GW = 360, GH = 210, N = GW * GH;
  // test the deck faster with ?fast=4 (up to 10), the same way ?time= and ?open= test the clock
  var FAST = Math.max(1, Math.min(10, +new URLSearchParams(location.search).get('fast') || 1));
  // and ?do=vac (or test, skim, gate, shovel) puts leva on that job first, so you don't have to wait for it to come up
  var DO = (new URLSearchParams(location.search).get('do') || '').toLowerCase();

  // ================= the deck as a grid =================
  // one cell is 2 x 2 map pixels. DECK is concrete you can walk on, WATER is water you can swim in.
  function unrle(s){
    var g = new Uint8Array(N), i = 0, v = 0, parts = s.split(',');
    for (var k = 0; k < parts.length; k++){ var n = parseInt(parts[k], 16); if (v) g.fill(1, i, i + n); i += n; v ^= 1; }
    return g;
  }
  function erode(src, r){
    var out = new Uint8Array(N), offs = [];
    for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + 0.5) offs.push(dx, dy);
    for (var y = 0; y < GH; y++) for (var x = 0; x < GW; x++){
      var i = y * GW + x; if (!src[i]) continue;
      var ok = 1;
      for (var k = 0; k < offs.length; k += 2){
        var xx = x + offs[k], yy = y + offs[k + 1];
        if (xx < 0 || yy < 0 || xx >= GW || yy >= GH || !src[yy * GW + xx]){ ok = 0; break; }
      }
      out[i] = ok;
    }
    return out;
  }
  var DECK = unrle(DECK_RLE), WATER = unrle(WATER_RLE);
  var BIG = mainDeck(erode(DECK, 2)), SMALL = mainDeck(erode(DECK, 1)), SWIM = erode(WATER, 2);
  var WORLD = {GW: GW, GH: GH, N: N, DECK: DECK, WATER: WATER, SWIM: SWIM};
  // The deck stops at the bathhouse wall and the fence by the lot (x 420). Past that is roof or outside the fence.
  // The little pockets behind the lounge chairs and the snack stand patio can't be walked to from the deck either.
  // Keep only the one deck everybody can get around, so a spot someone picks always has a way there.
  function mainDeck(m){
    for (var y = 0; y < GH; y++) for (var x = 210; x < GW; x++) m[y * GW + x] = 0;
    var keep = new Uint8Array(N), seed = 50 * GW + 125, q = [seed], h = 0;
    if (!m[seed]) return m;
    keep[seed] = 1;
    while (h < q.length){
      var i = q[h++], x0 = i % GW, y0 = (i / GW) | 0;
      if (x0 > 0 && m[i - 1] && !keep[i - 1]){ keep[i - 1] = 1; q.push(i - 1); }
      if (x0 < GW - 1 && m[i + 1] && !keep[i + 1]){ keep[i + 1] = 1; q.push(i + 1); }
      if (y0 > 0 && m[i - GW] && !keep[i - GW]){ keep[i - GW] = 1; q.push(i - GW); }
      if (y0 < GH - 1 && m[i + GW] && !keep[i + GW]){ keep[i + GW] = 1; q.push(i + GW); }
    }
    return keep;
  }
  // the real Dearborn weather, from pool-weather.js, once it has something to say
  function WXS(){ var w = window.PoolWeather; return w && w.ok ? w : null; }
  function wxWhy(){ var w = WXS(); return w ? w.reason() : null; }
  // cold and snow mean no swimming; the family still comes. Storms and tornado warnings send everybody inside until they pass.
  function chilly(){ var w = wxWhy(); return w === 'cold' || w === 'snow'; }
  function okOut(){ var w = wxWhy(); return !w || w === 'cold' || w === 'snow' || w === 'heat' || w === 'wind' || w === 'fog'; }   // fine for a walk to the window or the bench
  function wet(w){ return !!w && (w.kind === 'rain' || w.kind === 'drizzle' || w.kind === 'storm' || w.kind === 'sleet' || w.kind === 'tornado'); }
  function cellIdx(x, y){ var gx = Math.floor(x / 2), gy = Math.floor(y / 2); if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return -1; return gy * GW + gx; }
  function on(mask, x, y){ var i = cellIdx(x, y); return i >= 0 && mask[i] === 1; }
  function snap(mask, x, y){
    var gx = Math.max(0, Math.min(GW - 1, Math.floor(x / 2))), gy = Math.max(0, Math.min(GH - 1, Math.floor(y / 2)));
    if (mask[gy * GW + gx]) return [gx * 2 + 1, gy * 2 + 1];
    for (var r = 1; r < 60; r++){
      var best = null, bd = 1e9;
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++){
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        var xx = gx + dx, yy = gy + dy;
        if (xx < 0 || yy < 0 || xx >= GW || yy >= GH || !mask[yy * GW + xx]) continue;
        var d = dx * dx + dy * dy; if (d < bd){ bd = d; best = [xx * 2 + 1, yy * 2 + 1]; }
      }
      if (best) return best;
    }
    return [x, y];
  }
  function los(mask, x0, y0, x1, y1){
    var dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) + 1;
    for (var i = 0; i <= n; i++){ var t = i / n; if (!on(mask, x0 + dx * t, y0 + dy * t)) return false; }
    return true;
  }
  // A* over the grid, 8 ways, no cutting corners, then pulled straight wherever the path can see ahead
  var gS = new Float32Array(N), from = new Int32Array(N), seen = new Uint32Array(N), shut = new Uint32Array(N), gen = 0;
  var HMAX = N * 4, heapI = new Int32Array(HMAX), heapF = new Float32Array(HMAX), hn = 0;
  var DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
  function hpush(i, f){
    if (hn >= HMAX) return;
    var k = hn++; heapI[k] = i; heapF[k] = f;
    while (k > 0){ var p = (k - 1) >> 1; if (heapF[p] <= heapF[k]) break; var ti = heapI[p], tf = heapF[p]; heapI[p] = heapI[k]; heapF[p] = heapF[k]; heapI[k] = ti; heapF[k] = tf; k = p; }
  }
  function hpop(){
    var top = heapI[0]; hn--;
    if (hn > 0){
      heapI[0] = heapI[hn]; heapF[0] = heapF[hn];
      var k = 0;
      for (;;){
        var l = 2 * k + 1, r = l + 1, m = k;
        if (l < hn && heapF[l] < heapF[m]) m = l; if (r < hn && heapF[r] < heapF[m]) m = r;
        if (m === k) break;
        var ti = heapI[m], tf = heapF[m]; heapI[m] = heapI[k]; heapF[m] = heapF[k]; heapI[k] = ti; heapF[k] = tf; k = m;
      }
    }
    return top;
  }
  function path(mask, sx, sy, tx, ty){
    var s = snap(mask, sx, sy), t = snap(mask, tx, ty);
    var si = cellIdx(s[0], s[1]), ti = cellIdx(t[0], t[1]);
    if (si < 0 || ti < 0) return [];
    var tgx = ti % GW, tgy = (ti / GW) | 0;
    function h(i){ var dx = Math.abs(i % GW - tgx), dy = Math.abs(((i / GW) | 0) - tgy); return dx + dy - 0.5858 * Math.min(dx, dy); }
    gen++; hn = 0; gS[si] = 0; seen[si] = gen; from[si] = -1; hpush(si, h(si));
    var found = false, iters = 0, best = si, bestH = h(si);
    while (hn){
      var cur = hpop(); if (shut[cur] === gen) continue; shut[cur] = gen;
      if (cur === ti){ found = true; break; }
      var hc = h(cur); if (hc < bestH){ bestH = hc; best = cur; }
      if (++iters > 70000) break;
      var cx = cur % GW, cy = (cur / GW) | 0;
      for (var k = 0; k < 8; k++){
        var nx = cx + DX[k], ny = cy + DY[k];
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
        var ni = ny * GW + nx; if (!mask[ni] || shut[ni] === gen) continue;
        if (k >= 4 && (!mask[cy * GW + nx] || !mask[ny * GW + cx])) continue;
        var ng = gS[cur] + (k >= 4 ? 1.4142 : 1);
        if (seen[ni] !== gen || ng < gS[ni]){ seen[ni] = gen; gS[ni] = ng; from[ni] = cur; hpush(ni, ng + h(ni)); }
      }
    }
    // no way all the way there: get as close as the deck allows, never a straight line across whatever is in between
    if (!found){ if (best === si) return [[s[0], s[1]]]; ti = best; }
    var cells = []; for (var c = ti; c !== -1; c = from[c]) cells.push(c);
    cells.reverse();
    var pts = cells.map(function(i){ return [(i % GW) * 2 + 1, ((i / GW) | 0) * 2 + 1]; });
    var out = [], a = 0;
    while (a < pts.length - 1){
      var last = a + 1;
      for (var b = a + 2; b < pts.length; b += 2){ if (los(mask, pts[a][0], pts[a][1], pts[b][0], pts[b][1])) last = b; else break; }
      if (last < pts.length - 1 && los(mask, pts[a][0], pts[a][1], pts[pts.length - 1][0], pts[pts.length - 1][1])) last = pts.length - 1;
      out.push(pts[last]); a = last;
    }
    if (!out.length) out.push(pts[pts.length - 1]);
    return out;
  }

  // ================= places on the deck =================
  var POOLS = {
    dive: {name: 'the diving well', box: [132, 116, 188, 238]},
    lap: {name: 'the lap pool', box: [206, 116, 304, 306]},
    zero: {name: 'the zero depth', box: [326, 132, 402, 284]}
  };
  function poolAt(x, y){
    for (var k in POOLS){ var b = POOLS[k].box; if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) return k; }
    return null;
  }
  // a spot in the water. Swimming from somewhere, it has to be a straight swim there, not through the mushroom
  // fountain or the life ring. If nothing works, stay put (and pick again next time).
  function randomWater(pool, near, radius, from){
    var b = POOLS[pool].box;
    for (var tries = 0; tries < 80; tries++){
      var x = near ? near[0] + (Math.random() * 2 - 1) * radius : b[0] + Math.random() * (b[2] - b[0]);
      var y = near ? near[1] + (Math.random() * 2 - 1) * radius : b[1] + Math.random() * (b[3] - b[1]);
      if (poolAt(x, y) === pool && on(SWIM, x, y) && (!from || los(on(SWIM, from[0], from[1]) ? SWIM : WATER, from[0], from[1], x, y))) return [x, y];
    }
    if (from) return [from[0], from[1]];
    return snap(SWIM, near ? near[0] : (b[0] + b[2]) / 2, near ? near[1] : (b[1] + b[3]) / 2);
  }
  // the closest place to climb out of the pool someone is in
  function exitFor(a){
    var best = null, bd = 1e9;
    for (var key in SPOTS){ var sp = SPOTS[key]; if (a.pool && sp.pool !== a.pool) continue; var d = Math.hypot(sp.water[0] - a.x, sp.water[1] - a.y); if (d < bd){ bd = d; best = sp; } }
    return best || SPOTS.lapN;
  }
  // swim to a point the long way around anything in the way
  function swimTo(a, dt, st, tx, ty, speed){
    if (!st.route){ var m = on(SWIM, a.x, a.y) ? SWIM : WATER; st.route = los(m, a.x, a.y, tx, ty) ? [[tx, ty]] : path(m, a.x, a.y, tx, ty); }
    var p = st.route[0]; if (!p) return true;
    if (moveTo(a, p[0], p[1], speed, dt)){ st.route.shift(); return !st.route.length; }
    return false;
  }
  // where you get in and out; deck spots for small feet, water spots just off the edge
  var SPOTS = {
    zero: {pool: 'zero', deck: [404, 214], water: [381, 226]},
    lapN: {pool: 'lap', deck: [255, 109], water: [255, 132]},
    lapS: {pool: 'lap', deck: [255, 313], water: [255, 292]},
    dive: {pool: 'dive', deck: [171, 241], water: [165, 224]}
  };
  var SPOT_NAME = {zero: 'the zero depth', lapN: 'the shallow end of the lap pool', lapS: 'the deep end of the lap pool', dive: 'the diving well'};
  var PLACES = {
    pump: {door: [250, 86], inside: [250, 73], name: 'the pump room'},
    office: {door: [411, 176], inside: [432, 176], name: 'the office'},
    pit: {door: [411, 194], inside: [432, 194], name: 'the pit'},
    arcade: {door: [411, 222], inside: [432, 222], name: 'the guard shack'},
    gate: {door: [416, 190], inside: [440, 190], name: 'the front gate'},
    girls: {door: [414, 108], inside: [470, 108], name: "the girls' bathhouse"},
    boys: {door: [414, 272], inside: [470, 272], name: "the boys' bathhouse"}
  };
  var KIT_SPOTS = {lap: [[263, 109, 'e'], [247, 313, 'w']], zero: [[409, 213, 'w']], dive: [[171, 241, 'w']]};
  var GATE_SPOT = [371, 107];
  // Their towels are on the south deck. Friday nights the band takes the south deck, so the towels move up
  // by the zero depth, nobody walks through the crowd, and volleyball waits for another night.
  var TOWELS_DAY = {m: [351, 331], mel: [373, 337]}, TOWELS_BAND = {m: [372, 124], mel: [390, 124]};
  var TOWELS = {m: TOWELS_DAY.m, mel: TOWELS_DAY.mel};
  function withoutBand(m){
    var c = new Uint8Array(m);
    for (var y = 157; y <= 197; y++) for (var x = 124; x <= 207; x++) c[y * GW + x] = 0;
    return mainDeck(c);
  }
  var BIG_DAY = BIG, SMALL_DAY = SMALL, BIG_BAND = withoutBand(BIG), SMALL_BAND = withoutBand(SMALL);
  // The lane lines run across the middle of the lap pool (rope to rope, y 188 to 235). They float on top and
  // stop a vacuum pole cold, so leva vacuums the open water at each end from the deck behind it.
  var LANE_TOP = 188, LANE_BOTTOM = 235;
  var VAC_ZONES = {
    n: {x0: 222, x1: 288, near: 131, far: LANE_TOP - 8, stand: 110, face: 's', name: 'the shallow end', east: true},
    s: {x0: 222, x1: 288, near: 291, far: LANE_BOTTOM + 8, stand: 310, face: 'n', name: 'the deep end', east: false}
  };

  // ================= the deck's memory =================
  // kept in this browser, so the deck picks up where it left off next time you visit
  var KEY = 'levagood-deck-v1';
  function today(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function freshDay(){ return {ariSwims: 0, ariTime: 0, leaves: 0, youLeaves: 0, tests: 0, fixes: 0, reminders: 0, treats: 0, volleyBest: 0, newFacts: 0, lunch: 0, snacks: 0, gma: 0, gmaSnacks: 0}; }
  var MEM = {
    v: 1, day: today(), today: freshDay(), visits: 0,
    ari: {spots: {zero: 0.5, lapN: 0.5, lapS: 0.5, dive: 0.5}, best: null, sit: 0, paw: 0, roll: 0, treats: 0},
    leva: {seen: {zero: 0, lapN: 0, lapS: 0, dive: 0}, watch: null, jokes: []},
    // Em: bold, goggles on, cannonballs first, all about volleyball right now.
    // Mel: curious, asks leva everything, loves fishing and catfish, sings all day.
    m: {cannonball: 1, float: 0.2, handstand: 0.75, run: 0.55, facts: 0, volley: 0.35, volleyBest: 4, volleys: 0, rallyBest: 0},
    mel: {cannonball: 0.1, float: 1, handstand: 0.2, run: 0.2, facts: 0, fish: 2, bump: 0.35, sings: 0},
    // Yenny: the girls' mom and Em's coach. She learns new drills, the girls' favorite lunches, and pool sense from leva.
    yenny: {run: 0, coached: 0, tips: 3, lunches: 0, snacks: 0, treats: 0, swims: 0, facts: 0, likes: {}, trioBest: 0, nutty: 0},
    // Grandma Sweetheart: the girls' great grandma. She learns what each girl likes best, their news, and a little pool sense from leva.
    gma: {snacks: 0, treats: 0, likes: {}, news: {}, heard: 0, told: 0, facts: 0},
    chem: null, log: [], visitor: {name: '', chats: 0, topics: {}, met: {}, likes: {}},
    // the visitor's game: points, badges, leva's daily work order, your swim level, your towel and the Swim Team
    game: {pts: 0, badges: {}, n: {spots: 0, leaves: 0, cards: {}, rooms: {}}, order: null, streak: {last: '', n: 0, best: 0}, daily: {day: '', watch: 0, ask: 0}, hello: false, fresh: null,
      lvl: null, towel: null, tryout: null, team: 0, park: {pts: 0}}
  };
  // anything new since a visitor was last here gets its starting value
  var DEFAULTS = JSON.parse(JSON.stringify(MEM));
  function fill(dst, src){
    for (var k in src){
      if (dst[k] === undefined || dst[k] === null && src[k] !== null) dst[k] = JSON.parse(JSON.stringify(src[k]));
      else if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k]) && dst[k] && typeof dst[k] === 'object') fill(dst[k], src[k]);
    }
  }
  function load(){
    try {
      var raw = localStorage.getItem(KEY); if (!raw) return;
      var m = JSON.parse(raw); if (!m || m.v !== 1) return;
      for (var k in MEM) if (m[k] !== undefined) MEM[k] = m[k];
    } catch (e) {}
    fill(MEM, DEFAULTS);
    if (MEM.day !== today()){ MEM.day = today(); MEM.today = freshDay(); }
    // M goes by Em now, in the old log lines too
    MEM.log.forEach(function(l){ if (l && l.text) l.text = l.text.replace(/(^|[^A-Za-z])M(?=('s)?([^A-Za-z]|$))/g, '$1Em'); });
  }
  var saveAt = 0;
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(MEM)); } catch (e) {} }
  function log(text, who){
    MEM.log.push({t: Date.now(), who: who || 'leva', text: text});
    if (MEM.log.length > 40) MEM.log.splice(0, MEM.log.length - 40);
    save(); boardDirty = true;
  }

  // ================= the water =================
  var W = {ph: 7.7, cl: 1.4, dirt: 0.3, target: null, measured: null, leaves: [], leafClock: 6, fixPending: null, lastTest: -999, lastReport: 0, lastVac: -999, lastGate: '', clock: 0};
  function chemStep(dt, open){
    var m = dt / 60;
    if (W.target){
      var k = Math.min(1, dt / Math.max(1, W.target.left));
      W.ph += (W.target.ph - W.ph) * k; W.cl += (W.target.cl - W.cl) * k; W.target.left -= dt;
      if (W.target.left <= 0) W.target = null;
    } else {
      W.ph += (open ? 0.035 : 0.018) * m;
      W.cl -= (open ? (api.isNight() ? 0.03 : 0.07) : 0.02) * m;
    }
    var wx = WXS();
    if (wet(wx)){ W.cl -= 0.09 * wx.intensity * m; W.ph -= 0.03 * wx.intensity * m; W.rainedAt = W.clock; }
    W.ph = Math.max(6.8, Math.min(8.3, W.ph)); W.cl = Math.max(0, Math.min(6, W.cl));
    W.dirt = Math.min(1, W.dirt + (open ? 0.012 : 0.004) * m);
    // leaves blow in off the park trees
    W.leafClock -= dt;
    if (W.leafClock <= 0){
      // a leaf every half minute to a minute on a calm day, less at night, a lot more when it's windy
      W.leafClock = ((api.isNight() ? 55 : 30) + Math.random() * 30) / (1 + (wx ? wx.windMph : 0) / 15);
      if (W.leaves.length < 14){
        var r = Math.random(), pool = r < 0.55 ? 'lap' : r < 0.8 ? 'dive' : 'zero', p = randomWater(pool);
        W.leaves.push({x: p[0], y: p[1], vx: 0, vy: 0, pool: pool, c: ['#6b8e23', '#8a6a3a', '#a7c957', '#b5651d'][Math.floor(Math.random() * 4)], k: Math.random() * 6.28, grab: 0});
      }
    }
    W.leaves.forEach(function(l){
      l.k += dt * 0.4;
      l.vx += (Math.cos(l.k) * 0.6 - l.vx) * dt; l.vy += (Math.sin(l.k * 0.7) * 0.4 - l.vy) * dt;
      var nx = l.x + l.vx * dt, ny = l.y + l.vy * dt;
      if (poolAt(nx, ny) === l.pool && on(SWIM, nx, ny)){ l.x = nx; l.y = ny; } else { l.k += 1.6; }
    });
  }
  function drawLeaves(ctx){
    W.leaves.forEach(function(l){
      var x = Math.round(l.x), y = Math.round(l.y);
      ctx.fillStyle = 'rgba(20,40,60,.18)'; ctx.fillRect(x + 1, y + 1, 3, 2);
      ctx.fillStyle = l.c; ctx.fillRect(x, y, 3, 2); ctx.fillRect(x + (Math.cos(l.k) > 0 ? 2 : 0), y - 1, 1, 1);
    });
    // a green tint creeps into the water if the chlorine runs low; leva does not let it get far
    var g = Math.max(0, (0.9 - W.cl) / 0.9) * 0.28;
    if (g > 0.01){
      if (!tintCanvas){
        tintCanvas = document.createElement('canvas'); tintCanvas.width = 720; tintCanvas.height = 420;
        var tc = tintCanvas.getContext('2d'); tc.fillStyle = 'rgb(80,140,40)';
        for (var i = 0; i < N; i++) if (WATER[i]) tc.fillRect((i % GW) * 2, ((i / GW) | 0) * 2, 2, 2);
      }
      ctx.save(); ctx.globalAlpha = g; ctx.drawImage(tintCanvas, 0, 0); ctx.restore();
    }
  }
  var tintCanvas = null;
  function readingsOk(ph, cl){ return ph >= 7.3 && ph <= 7.7 && cl >= 1.5 && cl <= 3.5; }
  function fmt(n, d){ return (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d); }

  // ================= speech bubbles and little effects =================
  var bubbleLayer = null, bubbles = [], fx = [], splashes = [];
  var NAME = {leva: 'leva', ari: 'Ari', m: 'Em', mel: 'Mel', yenny: 'Yenny', gma: 'Grandma Sweetheart'};
  function say(who, text, dur){
    if (!bubbleLayer || reduce) return;
    bubbles = bubbles.filter(function(b){ if (b.who === who){ b.el.remove(); return false; } return true; });
    var el = document.createElement('div'); el.className = 'bub bub-' + who;
    var nm = document.createElement('b'); nm.textContent = NAME[who]; el.appendChild(nm);
    el.appendChild(document.createTextNode(text));
    bubbleLayer.appendChild(el);
    bubbles.push({who: who, el: el, left: dur || Math.min(6.5, 1.8 + text.length * 0.055)});
    spoke(who, text);
    heardFact(who, text);
  }
  // a conversation: lines play one after another, each waits for the last to be read. A line marked keep (the
  // fifth slot) is news for the visitor, like a new unlock, so a hurry-up line from someone else never knocks it out.
  var threads = [];
  function convo(lines, urgent){
    var th = {items: lines.map(function(l){ return {who: l[0], text: l[1], pause: l[2] || 0, fn: l[3], keep: !!l[4]}; }), wait: 0, born: W.clock};
    th.keep = th.items.some(function(i){ return i.keep; });
    if (urgent){
      var who = {}; th.items.forEach(function(i){ if (i.who) who[i.who] = 1; });
      threads.forEach(function(t){ t.items = t.items.filter(function(i){ return i.keep || !who[i.who]; }); });
    }
    threads.push(th);
  }
  function speaking(who){ for (var i = 0; i < bubbles.length; i++) if (bubbles[i].who === who && bubbles[i].left > 0.5) return true; return false; }
  function talkStep(dt){
    threads = threads.filter(function(th){
      if (th.wait > 0){ th.wait -= dt; return true; }
      if (!th.items.length || W.clock - th.born > (th.keep ? 90 : 30)) return false;
      var it = th.items[0];
      if (it.who && (kids[it.who] && !kids[it.who].here || it.who === 'yenny' && !yen.here || it.who === 'gma' && !gma.here)){ th.items.shift(); return true; }
      if (it.who && speaking(it.who) && !th.mine) return true;
      th.items.shift(); th.mine = true;
      if (it.fn) it.fn();
      if (it.text){ say(it.who, it.text); th.wait = Math.min(5.5, 1.5 + it.text.length * 0.05) + it.pause; }
      else th.wait = it.pause;
      return true;
    });
  }
  function bubbleStep(dt){
    var lw = bubbleLayer && bubbleLayer.offsetWidth || 1440, bs = bubbles.length && bubbleLayer ? (bubbleLayer.getBoundingClientRect().width / lw) || 1 : 1;
    bubbles = bubbles.filter(function(b){
      b.left -= dt;
      if (b.left <= 0){ b.el.classList.add('bye'); setTimeout(function(){ b.el.remove(); }, 250); return false; }
      var a = ACT[b.who], p = a ? headOf(a) : null;
      if (!p){ b.el.style.display = 'none'; return true; }
      var hw = (b.el.offsetWidth || 0) / 2 / bs + 4;
      b.el.style.display = ''; b.el.style.left = (hw * 2 < lw ? Math.max(hw, Math.min(lw - hw, p[0])) : p[0]) + 'px'; b.el.style.top = p[1] + 'px';
      return true;
    });
  }
  // Past the bathhouse wall line you're inside, even on the last step of walking in or the first step out.
  // Same line the page uses for leva, so nobody is ever drawn on the roof.
  function walled(x, y){ return x > 418 && y > 88 && y < 292; }
  function headOf(a){
    if (a.id === 'leva'){
      if (lv.hidden || walled(lv.x, lv.y)){ var pl = PLACES[B.inside || 'pump']; return [pl.door[0] * 2, pl.door[1] * 2 - 30]; }
      return [lv.x * 2, lv.y * 2 - 60];
    }
    if (a.hidden || walled(a.x, a.y)) return null;
    var h = a.id === 'ari' ? (a.inWater ? 16 : 26) : a.id === 'yenny' ? (a.inWater ? 24 : (a.pose === 'sit' ? 32 : 42)) : (a.inWater ? 24 : (a.pose === 'sit' ? 30 : 36));
    return [a.x * 2, a.y * 2 - h];
  }
  function heart(x, y){ fx.push({k: 'heart', x: x, y: y, t: 0, life: 1.4}); }
  function drops(x, y, n){ for (var i = 0; i < n; i++){ var a = Math.random() * 6.28, v = 30 + Math.random() * 40; fx.push({k: 'drop', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 25, t: 0, life: 0.7 + Math.random() * 0.3}); } }
  function zzz(x, y){ fx.push({k: 'z', x: x, y: y, t: 0, life: 2.4}); }
  function splash(x, y, big){ splashes.push({x: x, y: y, t: 0, big: !!big}); }
  function fxStep(dt, lc){
    var spawn = [];
    fx = fx.filter(function(f){
      f.t += dt;
      if (f.t >= f.life){ if (f.k === 'treat' && !ari.hidden) spawn.push({k: 'heart', x: ari.x, y: ari.y, t: 0, life: 1.4}); return false; }
      var a = 1 - f.t / f.life;
      if (f.k === 'heart'){ drawHeartPx(lc, f.x * 2, f.y * 2 - 32 - f.t * 22, 1, a); }
      else if (f.k === 'note'){ lc.save(); lc.globalAlpha = a; lc.fillStyle = f.c; drawNote(lc, Math.round(f.x * 2 + Math.sin(f.t * 3 + f.s) * 4), Math.round(f.y * 2 - 22 - f.t * 26), f.s); lc.restore(); }
      else if (f.k === 'treat'){
        var u = f.t / f.life, tx = (f.x0 + (ari.x - f.x0) * u) * 2, ty = (f.y0 + (ari.y - 6 - f.y0) * u) * 2 - Math.sin(u * Math.PI) * 26;
        lc.fillStyle = '#6b4424'; lc.fillRect(Math.round(tx) - 4, Math.round(ty) - 1, 8, 3); lc.fillRect(Math.round(tx) - 5, Math.round(ty) - 2, 2, 5); lc.fillRect(Math.round(tx) + 3, Math.round(ty) - 2, 2, 5);
        lc.fillStyle = '#b07a44'; lc.fillRect(Math.round(tx) - 3, Math.round(ty) - 1, 6, 1);
      }
      else if (f.k === 'drop'){ f.x += f.vx * dt / 2; f.y += f.vy * dt / 2; f.vy += 140 * dt; lc.fillStyle = 'rgba(170,225,255,' + a + ')'; lc.fillRect(Math.round(f.x * 2), Math.round(f.y * 2), 3, 3); }
      else if (f.k === 'z'){ lc.fillStyle = 'rgba(40,50,90,' + a + ')'; lc.font = '10px Silkscreen, monospace'; lc.fillText('z', f.x * 2 + 8 + f.t * 6, f.y * 2 - 18 - f.t * 12); }
      else if (f.k === 'pts'){
        var px = Math.round(f.x * 2), py = Math.round(f.y * 2 - 14 - f.t * 26);
        lc.save(); lc.globalAlpha = Math.min(1, a * 1.6); lc.font = '16px Silkscreen, monospace'; lc.textAlign = 'center'; lc.lineJoin = 'round';
        lc.lineWidth = 4; lc.strokeStyle = '#0A0A0A'; lc.strokeText(f.text, px, py); lc.fillStyle = '#FFD23A'; lc.fillText(f.text, px, py); lc.restore();
      }
      else if (f.k === 'tag'){
        var tx2 = Math.round(f.x * 2), ty2 = Math.round(f.y * 2 - 12 - Math.abs(Math.sin(f.t * 3)) * 4);
        lc.save(); lc.globalAlpha = Math.min(1, a * 3); lc.font = '14px Silkscreen, monospace'; lc.textAlign = 'center'; lc.lineJoin = 'round';
        lc.lineWidth = 4; lc.strokeStyle = '#0A0A0A'; lc.strokeText(f.text, tx2, ty2); lc.fillStyle = '#ffffff'; lc.fillText(f.text, tx2, ty2);
        lc.fillStyle = '#0A0A0A'; lc.fillRect(tx2 - 4, ty2 + 4, 8, 3); lc.fillRect(tx2 - 2, ty2 + 7, 4, 2);
        lc.fillStyle = '#ffffff'; lc.fillRect(tx2 - 3, ty2 + 4, 6, 2); lc.fillRect(tx2 - 1, ty2 + 6, 2, 2); lc.restore();
      }
      else if (f.k === 'scoop'){
        lc.save(); lc.globalAlpha = a * (f.faint ? 0.5 : 0.9); lc.strokeStyle = '#ffffff'; lc.lineWidth = f.faint ? 1.5 : 2.5;
        lc.beginPath(); lc.arc(f.x * 2, f.y * 2, 5 + f.t / f.life * (f.faint ? 10 : 16), 0, Math.PI * 2); lc.stroke(); lc.restore();
      }
      return true;
    });
    if (spawn.length) fx = fx.concat(spawn);
  }
  // a little pixel music note, single or a beamed pair
  function drawNote(c, x, y, s){
    c.fillRect(x, y, 3, 2); c.fillRect(x + 2, y - 7, 1, 8);
    if (s === 2){ c.fillRect(x + 6, y - 1, 3, 2); c.fillRect(x + 8, y - 8, 1, 8); c.fillRect(x + 2, y - 8, 7, 2); }
    else { c.fillRect(x + 3, y - 7, 2, 1); c.fillRect(x + 4, y - 6, 1, 2); }
  }
  function splashStep(dt, ctx){
    splashes = splashes.filter(function(s){
      s.t += dt; if (s.t > 0.75) return false;
      var n = Math.min(2, Math.floor(s.t * 4));
      api.draw('splash' + n, s.x - 10, s.y - 12);
      if (s.big && s.t < 0.5) api.draw('splash' + Math.min(2, n + 1), s.x - 14 + (s.t * 12 | 0), s.y - 16);
      return true;
    });
  }
  // The leva heart, pixel for pixel the one in the logo on every page. No other heart on the site.
  var HEART = ['..XXXXXX..XXXXXX...', '.XXXXXXXXXXXXXXXX..', '.XAAAAXXXXXXXXXXX..', 'XXAAAAXXXXXXXXXXXX.', 'XXAAAAXXXXXXXXXXXX.', '.XXAAAAXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXX..', 'XXXXXXXXXXXXXXXXXX.', '.XXXXXXXXXXXXXXXX..', '.XXXXXXXXXXXXXXXX..', '.XXXXXXXXXXXXXXXX..', '..XXXXXXXXXXXXXX...',
    '...XXXXXXXXXXXX....', '....XXXXXXXXXXXX...', '....XXXXXXXXXX.....', '......XXXXXX.......', '.......XXXX........', '........XX.........'];
  var heartCv = null;
  function heartImg(){
    if (heartCv) return heartCv;
    heartCv = document.createElement('canvas'); heartCv.width = 19; heartCv.height = 18;
    var h = heartCv.getContext('2d');
    for (var r = 0; r < 18; r++) for (var q = 0; q < 19; q++){
      var ch = HEART[r].charAt(q); if (ch === '.') continue;
      h.fillStyle = ch === 'A' ? '#FF96C8' : '#FF2E88'; h.fillRect(q, r, 1, 1);
    }
    return heartCv;
  }
  // scale 1 is the heart at one pixel a cell, 19 wide and 18 tall
  function drawHeartPx(c, cx, cy, scale, alpha){
    var w = Math.round(19 * scale), h = Math.round(18 * scale);
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.imageSmoothingEnabled = false;
    c.drawImage(heartImg(), Math.round(cx - w / 2), Math.round(cy - h / 2), w, h);
    c.restore();
  }
  function beat(t){ var p = (t % 1.1) / 1.1; return p < 0.08 ? 1 + p / 0.08 * 0.18 : p < 0.16 ? 1.18 - (p - 0.08) / 0.08 * 0.18 : p < 0.3 ? 1 + (p - 0.16) / 0.14 * 0.09 : p < 0.4 ? 1.09 - (p - 0.3) / 0.1 * 0.09 : 1; }

  // ================= moving around =================
  function faceOf(dx, dy, prev){
    if (Math.abs(dx) > Math.abs(dy) * 1.15) return dx > 0 ? 'e' : 'w';
    if (Math.abs(dy) > Math.abs(dx) * 1.15) return dy > 0 ? 's' : 'n';
    return prev || 's';
  }
  function moveTo(a, tx, ty, speed, dt){
    var dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy), m = speed * dt;
    if (d <= m){ a.x = tx; a.y = ty; return true; }
    a.x += dx / d * m; a.y += dy / d * m; a.face = faceOf(dx, dy, a.face); a.t += dt * speed / 13;
    return false;
  }
  function follow(a, dt, speed){
    if (!a.path || !a.path.length) return true;
    var p = a.path[0];
    if (moveTo(a, p[0], p[1], speed, dt)){ a.path.shift(); return !a.path.length; }
    return false;
  }
  function dist(a, b){ return Math.hypot(a.x - b.x, a.y - b.y); }

  // steps a plan is made of. Every character runs the same little plan machine.
  function go(x, y, o){ return Object.assign({k: 'go', x: x, y: y}, o || {}); }
  function act(name, wait, o){ return Object.assign({k: 'act', act: name, wait: wait}, o || {}); }
  function fn(f){ return {k: 'fn', f: f}; }
  function wait(s){ return {k: 'act', act: null, wait: s}; }
  function until(c, max){ return {k: 'until', c: c, max: max || 30}; }
  function line(who, text){ return fn(function(){ say(who, text); }); }
  function runPlan(a, dt){
    if (a.wait > 0){
      a.wait -= dt; if (a.tick) a.tick(dt);
      if (a.wait > 0) return;
      a.wait = 0; a.tick = null; a.si++;
    }
    if (!a.plan || a.si >= a.plan.length){ a.plan = null; return 'done'; }
    var st = a.plan[a.si];
    if (st.k === 'go'){
      if (!st.started){ st.started = true; a.act = null; a.hidden = false; a.running = !!st.run; if (st.at){ var at = st.at(); st.x = at[0]; st.y = at[1]; } a.path = path(a.mask, a.x, a.y, st.x, st.y); if (st.tool !== undefined) a.tool = st.tool; }
      a.moving = true;
      var sp = st.speed || a.speed;
      if (follow(a, dt, sp)){ a.moving = false; if (st.face) a.face = st.face; a.si++; }
      return;
    }
    a.moving = false;
    if (st.k === 'straight'){
      if (!st.started){ st.started = true; a.act = null; if (st.show) a.hidden = false; }
      if (moveTo(a, st.x, st.y, st.speed || a.speed, dt)){ if (st.hide) a.hidden = true; a.si++; }
      return;
    }
    if (st.k === 'act'){
      a.act = st.act; if (st.face) a.face = st.face; a.hidden = !!st.hide; a.tick = st.tick || null;
      a.wait = typeof st.wait === 'function' ? st.wait() : st.wait; if (a.id === 'leva') lv.vt = 0;
      if (a.wait <= 0){ a.wait = 0; a.si++; }
      return;
    }
    if (st.k === 'fn'){ a.si++; st.f(a); return; }
    if (st.k === 'until'){ st.el = (st.el || 0) + dt; if (st.c(a) || st.el > st.max) a.si++; return; }
    if (st.k === 'custom'){ if (st.step(a, dt, st)) a.si++; return; }
  }
  function setPlan(a, steps){
    if (a.park && a.id !== 'gma' && !(steps && steps[0] && steps[0].park)) steps = parkBack(a).concat(steps || []);
    a.plan = steps; a.si = 0; a.wait = 0; a.tick = null; a.path = null; a.act = null; a.moving = false;
    // a new job means leva puts down whatever he was carrying
    if (a === B){ if (B.abort){ var f = B.abort; B.abort = null; f(); } B.tool = null; B.net = null; B.vac = null; }
    if (VB && (VB.a === a || VB.b === a)) VB = null;
  }

  // ================= the cast =================
  var api = null, lv = null, castImg = null, reduce = false, ready = false, T = 0;
  // leva's brain sits beside the leva object the page already draws
  var B = {id: 'leva', task: 'starting', inside: 'pump', lastPick: {}, talking: 0, thinking: false, rescue: null, busyLine: 0, walkRemind: 0, patrolFav: null};
  var ari = {id: 'ari', x: 262, y: 96, face: 'e', t: 0, mask: BIG, speed: 16, task: 'waking up', inWater: false, pool: null, pose: 'stand', swimCool: 25, noticed: false, hold: 0};
  var kids = {
    m: {id: 'm', x: TOWELS.m[0], y: TOWELS.m[1], face: 's', t: 0, mask: BIG, speed: 12, task: 'on her towel', pose: 'sit', inWater: false, pool: null, hidden: false, here: false, cool: 4},
    mel: {id: 'mel', x: TOWELS.mel[0], y: TOWELS.mel[1], face: 's', t: 0, mask: BIG, speed: 11, task: 'on her towel', pose: 'sit', inWater: false, pool: null, hidden: false, here: false, cool: 9}
  };
  var ACT = {leva: B, ari: ari, m: kids.m, mel: kids.mel};
  var lesson = null;
  var KID_START = {lastLesson: -25, lastQ: 12, lastJ: 45, lastAri: 5, lastVolley: -20, lastRally: 30, lastSing: 5, lastChat: 15};

  // ---------------- leva ----------------
  function levaPlan(steps, task){
    B.task = task; setPlan(B, steps);
  }
  function leaveBuilding(){
    if (!lv.hidden){
      // caught in a doorway on the way out: finish walking out the door first, so he never cuts the corner through the wall
      if (lv.x > 412 && lv.y > 88 && lv.y < 292){
        var near = null, bd = 1e9;
        ['office', 'pit', 'arcade'].forEach(function(k){ var d = PLACES[k].door, dd = Math.abs(d[1] - lv.y); if (dd < bd){ bd = dd; near = d; } });
        return [{k: 'straight', x: near[0], y: near[1], show: true, speed: 13}];
      }
      return [];
    }
    var pl = PLACES[B.inside] || PLACES.pump;
    return [fn(function(){ lv.x = pl.inside[0]; lv.y = pl.inside[1]; }), {k: 'straight', x: pl.door[0], y: pl.door[1], show: true, speed: 13}];
  }
  function enter(place, actName, secs, tick){
    var pl = PLACES[place];
    return [go(pl.door[0], pl.door[1]), {k: 'straight', x: pl.inside[0], y: pl.inside[1], hide: true, speed: 13},
      fn(function(){ B.inside = place; }), act(actName, secs, {hide: true, tick: tick})];
  }
  function out(place){ var pl = PLACES[place]; return {k: 'straight', x: pl.door[0], y: pl.door[1], show: true, speed: 13}; }

  function planTest(pool, why){
    var spots = KIT_SPOTS[pool], s = spots[Math.floor(Math.random() * spots.length)];
    return leaveBuilding().concat([
      go(s[0], s[1], {tool: null}),
      act('kit', 4.5, {face: s[2]}),
      fn(function(){ finishTest(pool, why); })
    ]);
  }
  function finishTest(pool, why){
    var ph = Math.round((W.ph + (Math.random() - 0.5) * 0.06) * 10) / 10, cl = Math.round((W.cl + (Math.random() - 0.5) * 0.1) * 10) / 10;
    W.measured = {ph: ph, cl: cl, at: Date.now(), clock: W.clock, pool: pool};
    W.lastTest = W.clock; MEM.today.tests++;
    var need = [];
    if (ph > 7.7) need.push('ph-down'); if (ph < 7.3) need.push('ph-up');
    if (cl < 1.5) need.push('cl-up'); if (cl > 3.5) need.push('cl-down');
    var read = 'pH ' + fmt(ph, 1) + ', chlorine ' + fmt(cl, 1) + ' ppm.';
    if (need.length){
      W.fixPending = {need: need, ph: ph, cl: cl};
      var what = need.indexOf('ph-down') >= 0 ? 'pH is running high.' : need.indexOf('ph-up') >= 0 ? 'pH is low.' : need.indexOf('cl-up') >= 0 ? 'Chlorine is low.' : 'Chlorine is high.';
      say('leva', read + ' ' + what + ' Pump room.');
      log('leva tested ' + POOLS[pool].name + '. ' + read + ' ' + what, 'leva');
    } else {
      say('leva', read + ' Good water.');
      log('leva tested ' + POOLS[pool].name + '. ' + read + ' All good.', 'leva');
    }
    if (why) why(ph, cl);
  }
  function planFix(){
    var f = W.fixPending;
    return leaveBuilding().concat(enter('pump', 'pump', 8)).concat([
      fn(function(){
        var bits = [];
        if (f.need.indexOf('ph-down') >= 0) bits.push('added a little acid to bring the pH down from ' + fmt(f.ph, 1));
        if (f.need.indexOf('ph-up') >= 0) bits.push('added soda ash to bring the pH up from ' + fmt(f.ph, 1));
        if (f.need.indexOf('cl-up') >= 0) bits.push('turned up the chlorine feeder from ' + fmt(f.cl, 1) + ' ppm');
        if (f.need.indexOf('cl-down') >= 0) bits.push('turned the chlorine feeder down from ' + fmt(f.cl, 1) + ' ppm');
        W.target = {ph: 7.5, cl: 2.4, left: 80}; W.fixPending = null; MEM.today.fixes++;
        log('leva ' + bits.join(' and ') + '.', 'leva');
      }),
      out('pump'),
      line('leva', 'Should read right in a couple minutes.')
    ]);
  }
  // ---- skimming ----
  // leva works the net until the water is clear, not just a few leaves. Whatever he can reach from where he's
  // standing comes out first, no walking. Then the leaf that's the shortest walk away, finishing the pool he's
  // at before he heads to the next one. only = stay on one pool (the vacuum job nets the lap pool first).
  var REACH = 54;
  // how many steps it is from leva to every spot on the deck, so he can pick the shortest walk
  var bfsD = null, bfsQ = null;
  function stepsFrom(x, y){
    if (!bfsD){ bfsD = new Int32Array(N); bfsQ = new Int32Array(N); }
    bfsD.fill(-1);
    var s0 = snap(BIG, x, y), si = cellIdx(s0[0], s0[1]); if (si < 0) return bfsD;
    var h = 0, t = 0; bfsQ[t++] = si; bfsD[si] = 0;
    while (h < t){
      var i = bfsQ[h++], cx = i % GW, cy = (i / GW) | 0, d = bfsD[i] + 1;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++){
        var nx = cx + dx, ny = cy + dy; if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
        var j = ny * GW + nx; if (!BIG[j] || bfsD[j] >= 0) continue;
        bfsD[j] = d; bfsQ[t++] = j;
      }
    }
    return bfsD;
  }
  // the closest place to stand, by walking, where the net reaches this leaf
  function standFor(D, leaf, r){
    var gx = Math.floor(leaf.x / 2), gy = Math.floor(leaf.y / 2), R = Math.ceil(r / 2), best = -1, bd = 1e9;
    for (var y = gy - R; y <= gy + R; y++) for (var x = gx - R; x <= gx + R; x++){
      if (x < 0 || y < 0 || x >= GW || y >= GH) continue;
      var j = y * GW + x; if (D[j] < 0 || D[j] >= bd) continue;
      var ex = x * 2 + 1 - leaf.x, ey = y * 2 + 1 - leaf.y; if (ex * ex + ey * ey > r * r) continue;
      bd = D[j]; best = j;
    }
    return best < 0 ? null : {spot: [(best % GW) * 2 + 1, ((best / GW) | 0) * 2 + 1], steps: bd};
  }
  function nextTarget(pool, only, skip){
    var cands = W.leaves.filter(function(l){ return skip.indexOf(l) < 0 && (!only || l.pool === only); });
    if (!cands.length) return null;
    // anything he can reach from right where he's standing: no walking
    var here = null, hd = 1e9;
    cands.forEach(function(l){ var d = Math.hypot(l.x - lv.x, l.y - lv.y); if (d < REACH - 6 && d < hd){ hd = d; here = l; } });
    if (here) return {leaf: here, path: []};
    // otherwise the shortest walk to a spot the net reaches from, finishing the pool he's at first
    var D = stepsFrom(lv.x, lv.y), best = null, bc = 1e9;
    cands.forEach(function(l){
      var sp = standFor(D, l, REACH - 2); if (!sp) return;
      var cost = sp.steps + (l.pool === pool ? 0 : 60);
      if (cost < bc){ bc = cost; best = {leaf: l, spot: sp.spot}; }
    });
    if (!best) return null;
    best.path = path(BIG, lv.x, lv.y, best.spot[0], best.spot[1]);
    return best;
  }
  // the leaf closest to leva, anywhere, for starting a round with the net
  function nextLeaf(){ var best = null, bd = 1e9; W.leaves.forEach(function(l){ var d = Math.hypot(l.x - lv.x, l.y - lv.y); if (d < bd){ bd = d; best = l; } }); return best; }
  function skimStep(first, only, got){
    return {k: 'custom', step: function(a, dt, st){
      if (!st.skip){ st.skip = []; st.pool = first; st.total = 0; }
      st.total += dt;
      if (!st.leaf || W.leaves.indexOf(st.leaf) < 0){
        var t = st.total < 150 ? nextTarget(st.pool, only, st.skip) : null;
        st.el = 0; st.leaf = null; B.net = null;
        if (!t){ if (only && st.netted) B.task = 'vacuuming the lap pool'; return true; }
        st.leaf = t.leaf; st.path = t.path; st.pool = t.leaf.pool; st.miss = st.miss || 0; st.netted = true; B.tool = 'skim';
        B.task = only ? 'netting the leaves off ' + POOLS[only].name : 'skimming leaves off ' + POOLS[st.pool].name;
      }
      var leaf = st.leaf, reach = Math.hypot(leaf.x - lv.x, leaf.y - lv.y);
      if (st.path.length){
        // walking over, and he stops as soon as the net will reach it
        if (reach < REACH - 6){ st.path = []; a.path = null; }
        else { a.path = st.path; a.moving = true; follow(a, dt, 11); return false; }
      }
      if (reach > REACH){
        // it drifted off while he walked over. Go again, and after a few tries let it come to him.
        if (++st.miss > 3){ st.skip.push(leaf); st.leaf = null; st.miss = 0; }
        else { var sp2 = standFor(stepsFrom(lv.x, lv.y), leaf, REACH - 2); st.path = sp2 ? path(BIG, lv.x, lv.y, sp2.spot[0], sp2.spot[1]) : []; if (!sp2){ st.skip.push(leaf); st.leaf = null; } }
        return false;
      }
      // sweep the net out to the leaf. It takes whatever's floating right around it too.
      st.el += dt;
      B.net = [leaf.x, leaf.y]; a.face = faceOf(leaf.x - lv.x, leaf.y - lv.y, a.face);
      if (st.el > 1.1){
        W.leaves = W.leaves.filter(function(l){
          var hit = l === leaf || (l.pool === leaf.pool && Math.hypot(l.x - leaf.x, l.y - leaf.y) < 11);
          if (hit){ got[l.pool] = (got[l.pool] || 0) + 1; MEM.today.leaves++; boardDirty = true; }
          return !hit;
        });
        B.net = null; st.leaf = null; st.miss = 0;
      }
      return false;
    }};
  }
  function leafCount(got){ var n = 0; for (var k in got) n += got[k]; return n; }
  function skimWords(got){
    var parts = Object.keys(got).filter(function(k){ return got[k]; }).map(function(k){ return got[k] + (got[k] === 1 ? ' leaf' : ' leaves') + ' off ' + POOLS[k].name; });
    return parts.length < 2 ? (parts[0] || '') : parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1];
  }
  function planSkim(pool){
    if (!W.leaves.length) return null;
    var got = {}, done = false;
    function wrap(){ if (done) return; done = true; var n = leafCount(got); if (n) log('leva skimmed ' + skimWords(got) + '.', 'leva'); }
    return leaveBuilding().concat([fn(function(){ B.abort = wrap; }), skimStep(pool, null, got), fn(function(){ B.tool = null; B.net = null; B.abort = null; wrap(); })]);
  }

  function nearestLeafPool(){ var l = nextLeaf(); return l ? l.pool : null; }
  function planRescue(){
    var called = false;
    return leaveBuilding().concat([{k: 'custom', step: function(a, dt, st){
      if (!ari.inWater){ return true; }
      st.re = (st.re || 0) - dt;
      if (st.re <= 0 || !a.path){
        st.re = 1.1;
        st.spot = snap(BIG, ari.x, ari.y);
        a.path = path(BIG, lv.x, lv.y, st.spot[0], st.spot[1]);
      }
      var near = Math.hypot(ari.x - lv.x, ari.y - lv.y);
      if (a.path && a.path.length) follow(a, dt, 17);
      if (near < 30 && (!a.path || !a.path.length)){ liftAri(); return true; }
      return false;
    }}]);
  }
  function planReport(){ return leaveBuilding().concat(enter('office', 'report', 4)).concat([out('office'), fn(function(){ W.lastReport = W.clock; })]); }
  // ---- vacuuming the lap pool ----
  // The head rides the floor on a pole, with the hose floating back to the skimmer. leva can't get the pole past
  // the lane ropes, so he works the shallow end from the north deck, then walks around and does the deep end
  // from the south deck. Push out to the rope, slide over, pull back to the wall, slide over, like mowing a lawn.
  var VAC_GAP = 7.3, VAC_SPEED = 13, vacTrail = [], vacGen = 0;
  var VAC_LINES = ["Slow strokes. Go fast and you just stir it back up.", "Lane lines stay in, so I work the ends.", "Shallow end first. It all rolls to the deep end anyway."];
  function vacStrokes(z){
    var n = Math.round((z.x1 - z.x0) / VAC_GAP), pts = [];
    for (var i = 0; i <= n; i++){
      var x = z.east ? z.x0 + (z.x1 - z.x0) * i / n : z.x1 - (z.x1 - z.x0) * i / n;
      if (i % 2) pts.push([x, z.far], [x, z.near]); else pts.push([x, z.near], [x, z.far]);
    }
    return pts;
  }
  // where he stands on the deck: a couple steps east of the head, working the pole off his side at an angle
  function vacStand(hx){ return Math.max(232, Math.min(292, hx + 16)); }
  function vacZone(key){
    var z = VAC_ZONES[key];
    return {k: 'custom', step: function(a, dt, st){
      if (!st.pts){
        st.pts = vacStrokes(z); st.i = 1; st.phase = 'in'; st.el = 0; st.mark = 0; vacGen++;
        B.vac = {zone: key, head: st.pts[0].slice(), dip: 0, walk: false};
        B.task = 'vacuuming ' + z.name + ' of the lap pool'; a.tool = 'vac';
        if (key === 'n' && Math.random() < 0.55) say('leva', VAC_LINES[Math.floor(Math.random() * VAC_LINES.length)]);
      }
      var v = B.vac;
      a.act = 'vac';
      // shuffle along the deck to stay with the head
      var tx = vacStand(v.head[0]), moved = Math.abs(tx - a.x) > 0.4 || Math.abs(z.stand - a.y) > 0.4;
      if (moved) moveTo(a, tx, z.stand, 9, dt);
      a.face = z.face; v.walk = moved; a.moving = moved;
      if (st.phase === 'in'){
        // down through the surface to the floor
        if (v.dip === 0) drops(v.head[0], v.head[1], 5);
        v.dip = Math.min(1, v.dip + dt / 1.6);
        if (v.dip >= 1) st.phase = 'work';
        return false;
      }
      if (st.phase === 'work'){
        var p = st.pts[st.i], dx = p[0] - v.head[0], dy = p[1] - v.head[1], d = Math.hypot(dx, dy);
        // easy at the turns, steady down the stroke
        st.el += dt;
        var m = VAC_SPEED * dt * Math.min(1, 0.3 + d / 9, 0.3 + st.el * 1.4);
        if (d <= m){ v.head[0] = p[0]; v.head[1] = p[1]; st.i++; st.el = 0; if (st.i >= st.pts.length) st.phase = 'out'; }
        else { v.head[0] += dx / d * m; v.head[1] += dy / d * m; }
        W.dirt = Math.max(0.05, W.dirt - dt * 0.004);
        st.mark -= dt;
        if (st.mark <= 0){ st.mark = 0.2; vacTrail.push({x: v.head[0], y: v.head[1], t: W.clock, g: vacGen}); }
        return false;
      }
      // lift it back out, dripping
      v.dip = Math.max(0, v.dip - dt / 1.2);
      if (v.dip > 0) return false;
      drops(v.head[0], v.head[1], 4);
      W.vacDone[key] = W.clock; B.vac = null; a.act = null; B.task = 'vacuuming the lap pool';
      return true;
    }};
  }
  function planVac(){
    // pick up where he left off if Ari or a storm pulled him away partway through
    if (!W.vacDone || (W.vacDone.n == null && W.vacDone.s == null) || W.clock - Math.max(W.vacDone.n || -1e9, W.vacDone.s || -1e9) > 600) W.vacDone = {};
    var keys = ['n', 's'].filter(function(k){ return W.vacDone[k] == null; });
    if (!keys.length){ W.vacDone = {}; keys = ['n', 's']; }
    // Skim first, then vacuum: get what's floating before it sinks, and the vacuum only has to get what's on
    // the floor. He nets any new leaves between ends and gives it one last pass when he's done.
    var got = {}, steps = leaveBuilding().concat([fn(function(){ B.abort = function(){ var n = leafCount(got); if (n) log('leva skimmed ' + skimWords(got) + '.', 'leva'); }; }), skimStep('lap', 'lap', got)]);
    keys.forEach(function(k, i){
      var z = VAC_ZONES[k], first = vacStrokes(z)[0];
      if (i) steps.push(skimStep('lap', 'lap', got));
      steps.push(go(vacStand(first[0]), z.stand, {tool: 'vac', face: z.face}), vacZone(k));
    });
    steps.push(skimStep('lap', 'lap', got));
    steps.push(fn(function(){
      B.tool = null; B.vac = null; B.net = null; W.lastVac = W.clock; W.vacDone = {}; W.dirt = Math.min(W.dirt, 0.06);
      var n = leafCount(got); B.abort = null;
      log(n ? 'leva skimmed ' + skimWords(got) + ', then vacuumed both ends and worked around the lane lines.' : 'leva vacuumed both ends of the lap pool and worked around the lane lines.', 'leva');
    }));
    return steps;
  }
  function noSwimmers(){ var w = WXS(); return !api.isOpen() || !!(w && w.closedForWeather()); }
  function vacHalfDone(){ return !!W.vacDone && (W.vacDone.n != null) !== (W.vacDone.s != null) && W.clock - Math.max(W.vacDone.n || -1e9, W.vacDone.s || -1e9) < 600; }
  // where the vacuum has been shows for a little while as a cleaner stripe on the floor
  function drawVacTrail(ctx){
    if (!vacTrail.length) return;
    var now = W.clock, LIFE = 45, B5 = 5;
    vacTrail = vacTrail.filter(function(p){ return now - p.t < LIFE; });
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 8;
    // one path per age band, so the overlaps inside a band don't stack up brighter
    for (var b = 0; b < B5; b++){
      ctx.strokeStyle = 'rgba(225,250,255,' + (0.16 * (1 - b / B5)).toFixed(3) + ')';
      ctx.beginPath(); var on = false;
      for (var i = 1; i < vacTrail.length; i++){
        var p = vacTrail[i], q = vacTrail[i - 1];
        if (p.g !== q.g || Math.min(B5 - 1, Math.floor((now - p.t) / LIFE * B5)) !== b){ on = false; continue; }
        if (!on){ ctx.moveTo(q.x, q.y); on = true; }
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function planGate(){ return leaveBuilding().concat([go(GATE_SPOT[0], GATE_SPOT[1]), act('gate', 2.5, {face: 'n'}), fn(function(){ W.lastGate = today(); log('leva chained the park gate for the night.', 'leva'); })]); }
  function planPit(){ return leaveBuilding().concat(enter('pit', 'pit', 6 + Math.random() * 4)).concat([out('pit')]); }
  function planArcade(){ return leaveBuilding().concat(enter('arcade', 'arcade', 8 + Math.random() * 20)).concat([out('arcade')]); }
  function planRest(){ return leaveBuilding().concat(enter('pump', 'pump', api.isOpen() ? 5 + Math.random() * 4 : 8 + Math.random() * 8)).concat([out('pump')]); }
  function planWatch(spotKey, secs){
    var s = SPOTS[spotKey], p = snap(BIG, s.deck[0] + (Math.random() - 0.5) * 20, s.deck[1] + (Math.random() - 0.5) * 12);
    var face = faceOf(s.water[0] - p[0], s.water[1] - p[1], 's');
    return leaveBuilding().concat([go(p[0], p[1], {tool: null}), act('watch', secs, {face: face})]);
  }
  function planKids(){
    var k = kids.m.inWater ? kids.m : kids.mel.inWater ? kids.mel : kids.m;
    var p = snap(BIG, k.x + (k.inWater ? 0 : 18), k.y + (k.inWater ? 0 : -10));
    return leaveBuilding().concat([go(p[0], p[1], {tool: null}), act('watch', 8 + Math.random() * 6, {face: faceOf(k.x - p[0], k.y - p[1], 's')})]);
  }
  function favSpot(){
    var best = null, n = 1;
    for (var k in MEM.leva.seen) if (MEM.leva.seen[k] > n){ n = MEM.leva.seen[k]; best = k; }
    return best;
  }
  var INSIDE_ACT = {pump: 'pump', pit: 'pit', office: 'report', arcade: 'arcade', gate: 'report'};
  function stayIn(place, secs){
    // already inside a building? stay put. Otherwise get to this one.
    if (lv.hidden && B.inside) return [act(INSIDE_ACT[B.inside] || 'report', secs, {hide: true})];
    return enter(place, INSIDE_ACT[place], secs);
  }
  var SHOVEL_ROUTE = [[250, 100], [320, 104], [320, 204], [320, 304], [252, 318], [194, 304], [194, 204], [194, 106], [250, 100], [370, 106], [410, 176]];
  function planShovel(){
    var steps = leaveBuilding();
    SHOVEL_ROUTE.forEach(function(p){ steps.push(go(p[0], p[1], {tool: 'shovel', speed: 9})); });
    steps.push(fn(function(){ B.tool = null; W.lastShovel = W.clock; log('leva shoveled a path around the pools.', 'leva'); }));
    return steps;
  }
  function pickLeva(){
    var open = api.isOpen(), night = api.isNight(), C = W.clock, options = [];
    var wx = WXS(), why = wx ? wx.reason() : null;
    if (why === 'tornado'){ levaPlan(stayIn('office', 40), 'sheltering inside for the tornado warning'); return; }
    if (why === 'storm'){ levaPlan(stayIn('pit', 30 + Math.random() * 20), 'waiting out the lightning under the pit roof'); return; }
    function add(name, score, planFn){ options.push({name: name, score: score + Math.random() * 8 - (B.lastPick[name] && C - B.lastPick[name] < 20 ? 25 : 0), plan: planFn}); }
    if (DO && !pickLeva.did){
      // ?do= from the address bar, once
      pickLeva.did = true;
      var job = {
        vac: function(){ return {steps: planVac(), task: 'vacuuming the lap pool'}; },
        test: function(){ return {steps: planTest('lap'), task: 'testing ' + POOLS.lap.name}; },
        skim: function(){ var p = nearestLeafPool(); return p ? {steps: planSkim(p), task: 'skimming leaves off ' + POOLS[p].name} : null; },
        gate: function(){ return {steps: planGate(), task: 'chaining the park gate'}; },
        shovel: function(){ return {steps: planShovel(), task: 'shoveling the deck'}; }
      }[DO];
      var jp = job && job();
      if (jp && jp.steps){ B.lastPick[DO] = C; levaPlan(jp.steps, jp.task); return; }
    }
    if (W.fixPending) add('fix', 70, function(){ return {steps: planFix(), task: 'adjusting the chemicals in the pump room'}; });
    var since = C - W.lastTest, every = open ? 150 : 240;
    add('test', since > every ? 42 + (since - every) / 10 : (W.lastTest < 0 && C > 14 ? 55 : 0), function(){ var p = ['lap', 'zero', 'dive'][Math.floor(Math.random() * 3)]; return {steps: planTest(p), task: 'testing ' + POOLS[p].name}; });
    // a round with the net clears every pool, so it's worth doing once a few leaves are down
    var nLeaves = W.leaves.length;
    if (nLeaves >= (open ? 3 : 2)) add('skim', 24 + nLeaves * 5, function(){ var p = nearestLeafPool(); return p ? {steps: planSkim(p), task: 'skimming leaves off ' + POOLS[p].name} : null; });
    if (open) add('report', C - W.lastReport > 220 ? 36 : 0, function(){ return {steps: planReport(), task: 'reporting to the office'}; });
    if (!open && W.lastGate !== today()) add('gate', 48, function(){ return {steps: planGate(), task: 'chaining the park gate'}; });
    // no vacuuming with swimmers in the water: before opening, after close, on a day too cold to swim,
    // or to finish a job Ari interrupted
    if (noSwimmers() && ((W.dirt > 0.25 && C - W.lastVac > 240) || vacHalfDone())) add('vac', vacHalfDone() ? 50 : 34 + W.dirt * 20, function(){ return {steps: planVac(), task: 'vacuuming the lap pool'}; });
    var fav = favSpot();
    if (fav && !ari.inWater) add('patrol', 20, function(){ return {steps: planWatch(fav, 10 + Math.random() * 8), task: 'keeping an eye on ' + SPOT_NAME[fav]}; });
    if (open && (kids.m.inWater || kids.mel.inWater)) add('kids', 24, function(){ return {steps: planKids(), task: 'watching Em and Mel swim'}; });
    if (!open){ add('pit', 10, function(){ return {steps: planPit(), task: 'checking the pit'}; }); if (night) add('arcade', 9, function(){ return {steps: planArcade(), task: 'playing invaders in the guard shack'}; }); }
    add('rest', 12, function(){ return {steps: planRest(), task: 'checking the pumps'}; });
    if (wx && wx.snow > 0.18 && C - (W.lastShovel || -999) > 50) add('shovel', 56 + wx.snow * 30, function(){ return {steps: planShovel(), task: 'shoveling the deck'}; });
    if (W.rainedAt && !wet(wx) && W.lastTest < W.rainedAt && C - W.rainedAt > 15) add('raintest', 62, function(){ return {steps: planTest('lap'), task: 'testing the water after the rain'}; });
    options.sort(function(a, b){ return b.score - a.score; });
    for (var i = 0; i < options.length; i++){
      var o = options[i], p = o.plan();
      if (p && p.steps){ B.lastPick[o.name] = C; levaPlan(p.steps, p.task); return; }
    }
  }
  function stepLeva(dt){
    if (!ready) return;
    dt *= FAST;
    if (B.talking > 0){
      B.talking -= dt;
      if (!B.rescue){
        if (B.act === 'vac' && B.vac){
          // he keeps the head on the floor and talks over his shoulder
          B.vac.walk = false; lv.act = 'vac'; lv.vac = B.vac;
        } else {
          lv.act = 'talk'; lv.hidden = false; lv.vac = null;
          lv.face = B.talkTo ? faceOf(B.talkTo.x - lv.x, B.talkTo.y - lv.y, 's') : 's';
        }
        if (B.talking <= 0){ B.talkTo = null; syncLeva(); }
        return;
      }
    }
    if (runPlan(B, dt) === 'done'){ B.rescue = null; pickLeva(); }
    syncLeva();
    var wx = WXS();
    if (wx && wx.snow > 0.02 && !lv.hidden && B.moving){
      if (B.tool === 'shovel') wx.clearSnow(lv.x, lv.y + 2, 8);
      else { B.printT = (B.printT || 0) - dt; if (B.printT <= 0){ B.printT = 0.28; B.side = !B.side; wx.pawPrint(lv.x, lv.y, B.side); } }
    }
  }
  // B carries the plan; lv is the object the page draws. Keep them in step.
  function syncLeva(){ lv.act = B.act || null; lv.hidden = !!B.hidden; lv.face = B.face || lv.face; lv.x = B.x; lv.y = B.y; lv.tool = B.tool || null; lv.net = B.net || null; lv.vac = B.act === 'vac' ? B.vac : null; lv.thinking = B.thinking; }
  Object.defineProperty(B, 'x', {get: function(){ return lv.x; }, set: function(v){ lv.x = v; }});
  Object.defineProperty(B, 'y', {get: function(){ return lv.y; }, set: function(v){ lv.y = v; }});
  Object.defineProperty(B, 't', {get: function(){ return lv.t; }, set: function(v){ lv.t = v; }});
  B.mask = BIG; B.speed = 13;

  // ---------------- Ari ----------------
  var RESCUE = [
    {call: [['leva', 'Ari. Out of the pool.'], ['ari', 'Five more minutes?']], after: [['leva', 'Zero more minutes.']]},
    {call: [["leva", "Ari, beagles aren't allowed in the pool."], ['ari', "I'm not a beagle. I'm a lifeguard."]], after: [['leva', 'Lifeguards have whistles.'], ['ari', 'I have a collar.']]},
    {call: [['leva', 'Ari. We talked about this.'], ["ari", "We did? I wasn't listening."]], after: [['leva', 'I know, buddy.']]},
    {call: [['leva', 'Out, buddy. Rules are rules.'], ['ari', 'Who wrote the rules?']], after: [["leva", "I did. They're on the sign by the front counter."]]},
    {when: 'vac', call: [['leva', 'Ari. I just vacuumed that.'], ['ari', "And I'm helping. Doggy paddle."]], after: [["leva", "That's not how that works."]]},
    {call: [['leva', 'Fur in the filter again, Ari?'], ['ari', "It's fur. Very different from hair."]], after: [["leva", "Not to the filter it isn't."]]},
    {call: [['leva', 'Ari, out. You know the rule.'], ['ari', 'The sign says no running. I was swimming.']], after: [['leva', 'Nice try. Out.']]},
    {when: 'zero', call: [["leva", "Ari, it's the zero depth, not zero rules."], ['ari', 'Worth a shot.']], after: [['leva', 'It always is with you.']]},
    {when: 'night', call: [["leva", "Ari, it's after close."], ['ari', "That's when the water's warmest."]], after: [['leva', 'Still no.']]},
    {when: 'fav', call: [["leva", "Knew you'd be here."], ['ari', 'How?']], after: [["leva", "You always pick this spot. I pay attention."]]},
    {when: 'sit', call: [['leva', 'Ari. Out.'], ['ari', 'Sitting! Mel taught me.']], after: [['leva', 'Out first. Then sit.']]},
    {when: 'rain', call: [["leva", "Ari, it's raining. You're wet enough."], ['ari', 'Not this kind of wet.']], after: [['leva', 'Every kind of wet. Out.']]}
  ];
  var AFTER = [
    [['leva', "Let's get you dried off."]],
    [['leva', 'Thanks, buddy. Really.'], ['ari', "You're welcome!"]],
    [['ari', 'Can I get my own pool?'], ["leva", "Maybe a kiddie pool. Once it's in the budget."]],
    [['leva', 'Good boy. Now stay on the deck.'], ['ari', 'Define stay.']]
  ];
  var lastRescue = -1;
  function pickRescue(spot){
    var fav = favSpot(), night = !api.isOpen();
    var ok = RESCUE.filter(function(r, i){
      if (i === lastRescue) return false;
      if (r.when === 'zero') return spot === 'zero';
      if (r.when === 'vac') return justVacuumed(spot);
      if (r.when === 'night') return night;
      if (r.when === 'fav') return fav === spot;
      if (r.when === 'sit') return MEM.ari.sit >= 1;
      if (r.when === 'rain') return wet(WXS());
      return true;
    });
    // he's not going to pass up that one
    var fresh = justVacuumed(spot) && lastRescue !== RESCUE.findIndex(function(x){ return x.when === 'vac'; });
    var r = (fresh ? ok.filter(function(x){ return x.when === 'vac'; })[0] : null) || ok[Math.floor(Math.random() * ok.length)] || RESCUE[0];
    lastRescue = RESCUE.indexOf(r); return r;
  }
  // Ari is paddling around the end of the lap pool leva just vacuumed
  function justVacuumed(spot){
    if (spot !== 'lapN' && spot !== 'lapS') return false;
    return W.clock - W.lastVac < 600 || !!(W.vacDone && W.vacDone[spot === 'lapN' ? 'n' : 's'] != null);
  }
  function ariPlan(steps, task){
    if (ari.hidden && ari.inside && !(steps[0] && steps[0].stay)){
      var pl = PLACES[ari.inside];
      steps = [{k: 'straight', x: pl.door[0], y: pl.door[1], show: true, speed: 14}, fn(function(){ ari.inside = null; })].concat(steps);
    }
    ari.task = task; setPlan(ari, steps);
  }
  function ariInside(place, secs){
    if (ari.hidden && ari.inside) return [Object.assign(act(null, secs, {hide: true}), {stay: true})];
    var pl = PLACES[place];
    return [go(pl.door[0], pl.door[1] + 4, {speed: 20}), {k: 'straight', x: pl.inside[0], y: pl.inside[1], hide: true, speed: 16}, fn(function(){ ari.inside = place; }), act(null, secs, {hide: true})];
  }
  function ariThunder(){
    if (ari.inWater || ari.hopping) return;
    ari.scaredAt = W.clock;
    if (ari.hidden) return;
    say('ari', ['Nope. Nope. Nope.', 'Was that thunder?', "I'll be in the pump room."][Math.floor(Math.random() * 3)]);
    ariPlan(ariInside('pump', 40), 'hiding in the pump room. He does not like thunder.');
    if (!W.hidLogged){ W.hidLogged = true; log('Ari is hiding in the pump room. He does not like thunder.', 'ari'); }
  }
  function pickSpot(){
    // Ari weighs what has worked for him, and how far each spot is from leva right now
    var keys = Object.keys(SPOTS), ws = keys.map(function(k){
      var s = SPOTS[k], far = lv.hidden ? 1 : Math.min(1, Math.hypot(s.deck[0] - lv.x, s.deck[1] - lv.y) / 160);
      return Math.exp(3 * MEM.ari.spots[k]) * (0.3 + far);
    });
    var sum = ws.reduce(function(a, b){ return a + b; }, 0), r = Math.random() * sum;
    for (var i = 0; i < keys.length; i++){ r -= ws[i]; if (r <= 0) return keys[i]; }
    return keys[0];
  }
  function planSneak(){
    var key = pickSpot(), s = SPOTS[key];
    ari.spot = key;
    return [
      go(s.deck[0], s.deck[1], {speed: 19}),
      {k: 'custom', step: function(a, dt, st){ return hop(a, dt, st, s.water, 'swim', false); }},
      fn(function(){ a_inWater(key); }),
      {k: 'custom', step: function(a, dt, st){
        // paddle around near the edge; swim toward leva once he is on his way
        st.el = (st.el || 0) + dt;
        if (!ari.inWater) return true;
        if (ari.hold > 0){ ari.hold -= dt; return false; }
        if (B.rescue && Math.hypot(lv.x - ari.x, lv.y - ari.y) < 90){
          var tgt = snap(SWIM, lv.x, lv.y);
          if (poolAt(tgt[0], tgt[1]) === s.pool && los(on(SWIM, a.x, a.y) ? SWIM : WATER, a.x, a.y, tgt[0], tgt[1])) moveTo(a, tgt[0], tgt[1], 7, dt);
          return false;
        }
        if (!st.tgt || moveTo(a, st.tgt[0], st.tgt[1], 6, dt)) st.tgt = randomWater(s.pool, s.water, 26, [a.x, a.y]);
        // climbOut hands him a new plan; returning false keeps its first step from being skipped
        if (st.el > 40){ climbOut(s); return false; }
        return false;
      }}
    ];
  }
  function a_inWater(key){
    ari.inWater = true; ari.pool = SPOTS[key].pool; ari.noticed = false; ari.enterClock = W.clock; ari.pose = 'swim'; ari.spotted = false; ari.byVisitor = false;
    ari.task = 'swimming in ' + SPOT_NAME[key] + '. Not allowed.';
    MEM.today.ariSwims++; boardDirty = true;
  }
  function climbOut(s){
    // nobody came, so he let himself out: a hop up onto the deck where he got in
    var secs = W.clock - ari.enterClock;
    learnSpot(ari.spot, secs);
    var p = snap(SMALL, s.deck[0], s.deck[1]);
    log('Ari swam in ' + SPOT_NAME[ari.spot] + ' for ' + Math.round(secs) + ' seconds and let himself out.', 'ari');
    ariPlan([{k: 'custom', step: function(a, dt, st){ return swimTo(a, dt, st, s.water[0], s.water[1], 8); }},
      {k: 'custom', step: function(a, dt, st){ return hop(a, dt, st, p, 'hop', true); }},
      fn(function(){ ari.inWater = false; ari.pose = 'stand'; ari.noticed = false; ari.spotted = false; drops(ari.x, ari.y - 6, 10); splash(ari.x, ari.y - 4); }),
      act('shake', 1.2), wait(1)], 'drying off');
  }
  function learnSpot(key, secs){
    var r = Math.min(1, secs / 30), before = bestSpot();
    MEM.ari.spots[key] += 0.35 * (r - MEM.ari.spots[key]);
    MEM.today.ariTime += secs;
    var after = bestSpot();
    if (after && after !== before && MEM.ari.best !== after){
      MEM.ari.best = after;
      log('Ari has figured out ' + SPOT_NAME[after] + ' gets him the most swim time. He goes there first now.', 'ari');
    }
  }
  function bestSpot(){
    var best = null, v = -1, second = -1;
    for (var k in MEM.ari.spots){ var s = MEM.ari.spots[k]; if (s > v){ second = v; v = s; best = k; } else if (s > second) second = s; }
    return v - second > 0.12 ? best : null;
  }
  function liftAri(){
    var secs = W.clock - ari.enterClock, key = ari.spot;
    learnSpot(key, secs);
    MEM.leva.seen[key] = (MEM.leva.seen[key] || 0) + 1;
    var fav = favSpot();
    if (fav && MEM.leva.watch !== fav){ MEM.leva.watch = fav; log('leva noticed Ari keeps picking ' + SPOT_NAME[fav] + '. He is watching it closer now.', 'leva'); }
    // up and out, next to leva, on the deck side
    var p = snap(SMALL, lv.x + (lv.face === 'w' ? 12 : lv.face === 'e' ? -12 : 10), lv.y + (lv.face === 'n' ? 10 : lv.face === 's' ? -8 : 4));
    var r = B.rescue;
    ariPlan([
      {k: 'custom', step: function(a, dt, st){ return hop(a, dt, st, p, 'lift', true); }},
      fn(function(){ ari.inWater = false; ari.noticed = false; ari.spotted = false; ari.pose = 'stand'; ari.face = ari.x < lv.x ? 'e' : 'w'; drops(ari.x, ari.y - 6, 12); }),
      act('shake', 1.3, {tick: function(){ if (Math.random() < 0.3) drops(ari.x, ari.y - 6, 2); }}),
      act(MEM.ari.sit >= 1 ? 'sit' : 'happy', 3.2),
      wait(0.5)
    ], 'drying off');
    MEM.today.reminders++;
    log('Ari snuck into ' + SPOT_NAME[key] + '. ' + (ari.byVisitor ? 'A visitor spotted him first, and leva had him out in ' : 'leva had him out in ') + Math.round(secs) + ' seconds.', 'leva');
    ari.byVisitor = false;
    var tail = (r && r.after) || [];
    var extra = AFTER[Math.floor(Math.random() * AFTER.length)];
    if (MEM.ari.paw >= 1 && Math.random() < 0.5) extra = [['ari', 'Shake?'], ['leva', 'Nice try.']];
    convo([[null, null, 1.2]].concat(tail).concat(Math.random() < 0.6 ? extra : []));
    ari.swimCool = (api.isOpen() ? 50 : 70) + Math.random() * 50;
  }
  // a hop from the deck into the water, or back out, with a little arc and a splash
  function hop(a, dt, st, to, kind, outOfWater){
    // a hop is never part of a float or a handstand, so that pose doesn't come up onto the deck with her
    if (!st.from){ st.from = [a.x, a.y]; st.t = 0; a.hopping = kind; a.act = null; a.face = faceOf(to[0] - a.x, to[1] - a.y, a.face); }
    st.t += dt / (kind === 'tuck' ? 0.75 : 0.55);
    var t = Math.min(1, st.t);
    a.x = st.from[0] + (to[0] - st.from[0]) * t; a.y = st.from[1] + (to[1] - st.from[1]) * t;
    a.lift = Math.sin(t * Math.PI) * (kind === 'tuck' ? 16 : 9);
    // wet or dry the moment they land, so nobody stands on the water or swims on the deck for a frame
    if (t >= 1){ a.lift = 0; a.hopping = null; a.inWater = !outOfWater; if (!outOfWater) splash(to[0], to[1], kind === 'tuck'); if (kind === 'tuck' && a.id !== 'ari') witness('cannonball'); return true; }
    return false;
  }
  function pickAri(){
    var open = api.isOpen(), night = api.isNight(), wx = WXS(), why = wx ? wx.reason() : null;
    if (why === 'tornado') return ariPlan(ariInside('office', 30), 'sheltering inside with leva');
    if (why === 'storm' && W.clock - (ari.scaredAt || -999) < 120) return ariPlan(ariInside('pump', 30), 'hiding in the pump room. He does not like thunder.');
    if (wx && wx.snow > 0.1 && Math.random() < 0.65){
      var zx = ari.x + (Math.random() - 0.5) * 200, zy = ari.y + (Math.random() - 0.5) * 140, z = snap(SMALL, zx, zy);
      return ariPlan([go(z[0], z[1], {speed: 26}), act('happy', 1.2 + Math.random() * 1.5)], 'playing in the snow');
    }
    var levaFar = lv.hidden || Math.hypot(lv.x - ari.x, lv.y - ari.y) > 70, noSwim = why === 'storm' || why === 'snow' || why === 'cold';
    if (ari.swimCool <= 0 && levaFar && !B.rescue && !noSwim && Math.random() < 0.6) return ariPlan(planSneak(), 'up to something');
    // Yenny is Ari's favorite person. If she's on the deck, he goes to see her a lot.
    if (!noSwim && present('yenny') && !yen.inWater && Math.random() < 0.3 && W.clock - (ari.lastYen || -99) > 40 && ariToYen('pets')) return;
    // and Grandma Sweetheart always has a dog cookie in her basket
    if (!noSwim && gmaAt() && Math.random() < 0.15 && W.clock - (ari.lastGma || -99) > 90 && ariToGma()) return;
    var bag = [kids.m, kids.mel].filter(function(k){ return k.here && !k.inWater && k.task === 'on her towel'; });
    if (bag.length && !noSwim && Math.random() < 0.22 && W.clock - (ari.lastBeg || -999) > 70){
      var kk = pick(bag), bp = snap(SMALL, kk.x + 12, kk.y + 2); ari.lastBeg = W.clock;
      return ariPlan([go(bp[0], bp[1], {speed: 16}), fn(function(){ ari.face = 'w'; }), act('sit', 2.5), fn(function(){ begTreat(kk); }), act('happy', 3)], 'begging for a treat');
    }
    var r = Math.random(), kidsHere = kids.m.here && !kids.m.inWater && !lesson;
    if (kidsHere && r < 0.22){
      var k = Math.random() < 0.6 ? kids.mel : kids.m;
      var p = snap(SMALL, k.x + 12, k.y + 2);
      return ariPlan([go(p[0], p[1], {speed: 18}), fn(function(){ ari.face = 'w'; }), act('happy', 4 + Math.random() * 3)], 'visiting ' + NAME[k.id]);
    }
    if (!lv.hidden && r < 0.5){
      return ariPlan([{k: 'custom', step: function(a, dt, st){
        st.el = (st.el || 0) + dt; if (lv.hidden || st.el > 18 + Math.random() * 2) return true;
        var d = Math.hypot(lv.x - a.x, lv.y - a.y);
        if (d > 20){ st.re = (st.re || 0) - dt; if (st.re <= 0 || !a.path || !a.path.length){ st.re = 0.8; a.path = path(a.mask, a.x, a.y, lv.x - 12, lv.y + 4); } a.moving = true; follow(a, dt, 17); }
        else { a.moving = false; a.face = lv.x > a.x ? 'e' : 'w'; }
        return false;
      }}], 'following leva');
    }
    if ((night || !open) && r < 0.75){
      var den = snap(SMALL, 262 + Math.random() * 16, 92);
      return ariPlan([go(den[0], den[1], {speed: 12}), act('sleep', 18 + Math.random() * 24, {tick: function(){ if (Math.random() < 0.02) zzz(ari.x, ari.y); }})], 'napping by the pump room');
    }
    if (r < 0.62 && !night){
      var shade = [[208, 76], [122, 284], [192, 376]][Math.floor(Math.random() * 3)], sp = snap(SMALL, shade[0] + 10, shade[1] + 6);
      return ariPlan([go(sp[0], sp[1], {speed: 12}), act('sleep', 12 + Math.random() * 12, {tick: function(){ if (Math.random() < 0.015) zzz(ari.x, ari.y); }})], 'napping in the shade');
    }
    var tx = ari.x + (Math.random() - 0.5) * 160, ty = ari.y + (Math.random() - 0.5) * 110, q = snap(SMALL, tx, ty);
    ariPlan([go(q[0], q[1], {speed: 14}), act('sniff', 1.5 + Math.random() * 2.5)], 'sniffing around the deck');
  }
  function bandNight(){ return !!(api && api.bandOn && api.bandOn()); }
  var towelBand = null;
  function bandStep(){
    var band = bandNight(); if (band === towelBand) return;
    var first = towelBand === null; towelBand = band;
    var t = band ? TOWELS_BAND : TOWELS_DAY; TOWELS.m = t.m; TOWELS.mel = t.mel;
    BIG = band ? BIG_BAND : BIG_DAY; SMALL = band ? SMALL_BAND : SMALL_DAY;
    // everybody keeps leva's room around chairs, coolers and the diving boards, so nobody brushes over them
    B.mask = BIG; ari.mask = BIG; kids.m.mask = BIG; kids.mel.mask = BIG; yen.mask = BIG;
    if (first) return;
    // the band just started (or just packed up): the girls pick up their towels and move them
    if (VB){ VB = null; }
    ['m', 'mel'].forEach(function(id){ var k = kids[id]; if (k.here && !k.inWater && !k.hopping && !k.leaving && !lesson) kidPlan(k, towelSteps(k, 4 + Math.random() * 4), 'on her towel'); });
    if (yen.here && !yen.inWater && !yen.hopping && !yen.leaving) yenPlan(chairSteps(4 + Math.random() * 4), 'moving her towel');
  }
  function stepAri(dt){
    ari.swimCool -= dt;
    if (ari.talking > 0 && !ari.inWater && !ari.hidden && !ari.hopping){ ari.talking -= dt; ari.moving = false; if (ari.talking <= 0) ari.talkAct = null; }
    else if (runPlan(ari, dt) === 'done') pickAri();
    var wx = WXS();
    if (wx && wx.snow > 0.05 && ari.moving && !ari.hidden && !ari.inWater){
      ari.printT = (ari.printT || 0) - dt;
      if (ari.printT <= 0){ ari.printT = 0.16; ari.side = !ari.side; wx.pawPrint(ari.x + (ari.side ? 2 : -2), ari.y + (ari.side ? 1 : 0), ari.side); }
    }
    // leva notices a beagle in the pool: right away if he can see it, a little later if he only hears it
    if (ari.inWater && !ari.noticed){
      ari.noticeT = (ari.noticeT || 0) + dt;
      var d = Math.hypot(lv.x - ari.x, lv.y - ari.y), fav = MEM.leva.watch === ari.spot;
      var need = lv.hidden ? 10 : d < 120 ? 3 : d < 220 ? 5 : 7;
      if (fav) need *= 0.6;
      if (ari.noticeT > need){
        ari.noticed = true; ari.noticeT = 0;
        var r = pickRescue(ari.spot); B.rescue = r;
        levaPlan(planRescue(), 'getting Ari out of the pool');
        convo(r.call, true);
      }
    }
    if (ari.act === 'sit' || ari.act === 'sleep') ari.pose = ari.act; else if (!ari.inWater) ari.pose = 'stand';
  }

  // ---------------- Em and Mel ----------------
  var SKILL = {cannonball: {spot: 'dive', verb: 'the cannonball'}, float: {spot: 'zero', verb: 'the back float'}, handstand: {spot: 'lapN', verb: 'the handstand'}};
  var QA = [
    ['Why does the pool smell like chlorine?', "That smell is chloramines. It means the chlorine's busy. Clean water barely smells."],
    ['What is pH?', 'How acid or base the water is. We keep it between 7.2 and 7.8. Easy on your eyes.', 'test'],
    ['Why do my eyes sting?', "Usually it's the pH, not the chlorine. I'll check it.", 'test'],
    ['How deep is the diving well?', 'Twelve feet. Feet first until you know the water.'],
    ["Why can't we run on the deck?", 'Wet concrete is slick. Most pool injuries happen on the deck, not in the water.'],
    ['Where does the water go?', 'Drains and skimmers, through the pump, through the filters, back out the returns.'],
    ['Can Ari swim with us?', "Not in this pool. Dog fur clogs the filters. And rules are rules."],
    ['What does a lifeguard look for?', "Somebody quiet and upright who isn't getting anywhere. Drowning is usually silent."],
    ['What are the ropes for?', "Lane lines. They calm the waves so swimmers go faster."],
    ['Why do you test the water so much?', "Sun and swimmers use up chlorine all day. You can't fix what you don't measure."]
  ];
  // Mel's catfish facts, in the order she picks them up. She starts with two and learns the rest from leva.
  var FISH = [
    'Catfish have whiskers called barbels. They use them to smell and taste.',
    'Catfish have taste buds all over their bodies. Their whole body is basically a tongue!',
    "Most catfish don't have scales. Their skin is smooth and slimy.",
    'Catfish like to eat at night, down near the bottom.',
    "Channel catfish live in a lot of Michigan's lakes and rivers.",
    'Catfish have sharp spines on their fins, so you hold them carefully.',
    'Some catfish can make grunting sounds!',
    'Bullheads are little catfish. You can catch them off a pier.',
    'Some catfish in other countries grow bigger than a grown-up!',
    'Catfish can live a really long time. Some live more than 20 years.'
  ];
  var FISH_QA = [
    ['Why do catfish have whiskers?', "They're called barbels. Catfish smell and taste with them."],
    ['Can catfish really taste with their whole body?', 'Pretty much. They have taste buds all over their skin.'],
    ['Do catfish have scales?', "Most don't. Just smooth, slimy skin."],
    ['When do catfish eat?', 'Mostly at night, down near the bottom.'],
    ['Are there catfish in Michigan?', "Sure are. Channel catfish, in a lot of Michigan's lakes and rivers."],
    ['How do I hold a catfish?', 'Carefully. Their fins have sharp spines. Wet your hands first so you protect its slime coat.'],
    ['Do fish make noise?', 'Some catfish grunt. They rub their fin spines or thump their swim bladder.'],
    ['What can I catch off a pier?', 'Bluegill, perch, and little catfish called bullheads. Worms work great.'],
    ['How big do catfish get?', "Some overseas get bigger than a grown-up. Ours are smaller, but a big one will still bend your rod."],
    ['How long do catfish live?', 'A long time. Some live more than 20 years.']
  ];
  var EM_REACT = ['Cool. Gross. Cool.', 'How do you know all this?', "Okay, that's actually cool.", 'Can we go fishing after volleyball?', 'Ari would eat the catfish.'];
  function pick(a){ return a[Math.floor(Math.random() * a.length)]; }
  var JOKES = [
    ['Why do fish live in salt water?', 'Because pepper makes them sneeze!'],
    ['What do you call a dog that does magic?', 'A labracadabrador!'],
    ['Why did the oyster not share?', 'Because it was shellfish!'],
    ['What did the ocean say to the beach?', 'Nothing. It just waved!']
  ];
  function kidPlan(k, steps, task){ k.task = task; setPlan(k, steps); }
  function swimSteps(k, spotKey, secs, show){
    var s = SPOTS[spotKey];
    var steps = [
      kidGo(k, s.deck[0] + (k.id === 'm' ? -6 : 6), s.deck[1]),
      {k: 'custom', step: function(a, dt, st){
        if (!st.to){
          st.to = randomWater(s.pool, s.water, 8);
          // Em pulls her goggles down for the water, most of the time. Always for a cannonball.
          if (k.id === 'm'){ k.goggles = show === 'cannonball' || Math.random() < 0.65; if (k.goggles && show !== 'cannonball' && Math.random() < 0.35) say('m', pick(['Goggles on!', 'Goggles on. Here I go!'])); }
        }
        return hop(a, dt, st, st.to, show === 'cannonball' ? 'tuck' : 'hop', false);
      }},
      fn(function(){ k.inWater = true; k.pool = s.pool; k.pose = 'swim'; })
    ];
    if (show === 'float') steps.push(act('float', 5));
    if (show === 'handstand') steps.push(act('handstand', 3.5));
    steps.push({k: 'custom', step: function(a, dt, st){
      st.el = (st.el || 0) + dt;
      if (!st.tgt || moveTo(a, st.tgt[0], st.tgt[1], 9, dt)) st.tgt = randomWater(s.pool, s.water, 36, [a.x, a.y]);
      return st.el > secs;
    }});
    steps.push({k: 'custom', step: function(a, dt, st){ return swimTo(a, dt, st, s.water[0], s.water[1], 10); }});
    steps.push({k: 'custom', step: function(a, dt, st){ if (!st.p) st.p = snap(SMALL, s.deck[0] + (k.id === 'm' ? -6 : 6), s.deck[1]); return hop(a, dt, st, st.p, 'hop', true); }});
    steps.push(fn(function(){ k.inWater = false; k.pool = null; k.pose = 'walk'; drops(k.x, k.y - 10, 6); }));
    return steps;
  }
  function towelSteps(k, secs){
    return [toTowel(k), fn(function(){ k.face = 's'; k.task = 'on her towel'; }), act('sit', secs)];
  }
  function toTowel(k){ var g = kidGo(k, TOWELS[k.id][0], TOWELS[k.id][1]); g.at = function(){ return TOWELS[k.id]; }; return g; }
  function kidGo(k, x, y){ var run = Math.random() < MEM[k.id].run; return go(x, y, {speed: run ? 26 : k.speed, run: run}); }
  function pickKid(k){
    if (!api.isOpen()){ leaveKid(k); return; }
    if (lesson && W.clock - lesson.at > 100) lesson = null;
    if (lesson) return;
    var other = k.id === 'm' ? kids.mel : kids.m, free = !other.plan || other.task === 'on her towel';
    var r = Math.random();
    // a lesson, when one of them knows something the other does not
    var cold = chilly();
    if (free && !other.inWater && !cold && r < 0.35 && W.clock - pickKid.lastLesson > 45){
      var gaps = Object.keys(SKILL).map(function(s){ return {s: s, gap: MEM[k.id][s] - MEM[other.id][s]}; }).filter(function(g){ return Math.abs(g.gap) > 0.3; });
      if (gaps.length){ var g = gaps[Math.floor(Math.random() * gaps.length)]; startLesson(g.gap > 0 ? k : other, g.gap > 0 ? other : k, g.s); return; }
    }
    // Em's volleyball, pepper with Mel, Mel's songs, and talk on the towels
    var r2 = Math.random();
    if (k.id === 'm' && !k.inWater){
      if (free && other.here && !other.inWater && !other.leaving && r2 < 0.2 && W.clock - pickKid.lastRally > 100 && !bandNight()) return startRally(k, other, k);
      if (r2 < 0.42 && W.clock - pickKid.lastVolley > 45 && !bandNight()){ pickKid.lastVolley = W.clock; return kidPlan(k, volleySteps(k).concat(towelSteps(k, 5 + Math.random() * 4)), 'practicing volleyball'); }
    }
    if (k.id === 'mel' && !k.inWater && free && other.here && !other.inWater && !other.leaving && r2 >= 0.28 && r2 < 0.38 && W.clock - pickKid.lastRally > 100 && !bandNight()) return startRally(other, k, k);
    if (k.id === 'mel' && r2 < 0.28 && W.clock - pickKid.lastSing > 55){ pickKid.lastSing = W.clock; return kidPlan(k, singSteps(k), 'singing her favorite song'); }
    if (other.here && !other.inWater && other.task === 'on her towel' && r2 > 0.78 && W.clock - pickKid.lastChat > 45){ pickKid.lastChat = W.clock; return kidPlan(k, chatSteps(k), 'on her towel'); }
    if (k.id === 'mel' && r < 0.5 && !lv.hidden && !B.rescue && B.talking <= 0 && W.clock - pickKid.lastQ > 55){ pickKid.lastQ = W.clock; return askLeva(k); }
    if (k.id === 'm' && r < 0.45 && !lv.hidden && !B.rescue && B.talking <= 0 && MEM.leva.jokes.length < JOKES.length && W.clock - pickKid.lastJ > 90){ pickKid.lastJ = W.clock; return tellJoke(k); }
    if (r < 0.6 && !ari.inWater && ari.task !== 'up to something' && W.clock - pickKid.lastAri > 40){ pickKid.lastAri = W.clock; return trainAri(k); }
    if (cold) return kidPlan(k, towelSteps(k, 10 + Math.random() * 10), r < 0.5 ? 'bundled up on her towel' : 'on her towel');
    if (r < 0.85){
      var spot = k.id === 'm' ? (Math.random() < 0.5 ? 'lapN' : 'lapS') : (Math.random() < 0.7 ? 'zero' : 'lapN');
      return kidPlan(k, swimSteps(k, spot, 14 + Math.random() * 16).concat(towelSteps(k, 6 + Math.random() * 6)), 'swimming in ' + POOLS[SPOTS[spot].pool].name);
    }
    kidPlan(k, towelSteps(k, 8 + Math.random() * 8), 'on her towel');
  }
  Object.assign(pickKid, KID_START);
  function startLesson(teacher, learner, skill){
    pickKid.lastLesson = W.clock;
    var sk = SKILL[skill], spot = sk.spot;
    lesson = {teacher: teacher, learner: learner, skill: skill, phase: 'gather', at: W.clock};
    var intro = {cannonball: [[teacher.id, NAME[learner.id] + ', watch this. Cannonball!']], float: [[teacher.id, 'Lie back. Point your toes. Like this.']], handstand: [[teacher.id, 'Handstand contest!']]}[skill];
    var tsk = 'teaching ' + NAME[learner.id] + ' ' + sk.verb, lsk = 'learning ' + sk.verb + ' from ' + NAME[teacher.id];
    var s = SPOTS[spot];
    kidPlan(teacher, [go(s.deck[0] - 6, s.deck[1], {speed: teacher.speed}), until(function(){ return !learner.plan || learner.si >= 1 && !learner.moving; }, 25),
      fn(function(){ convo(intro); }), wait(1.2)].concat(swimSteps(teacher, spot, 5, skill).slice(1, 3))
      .concat(skill === 'cannonball' ? [] : [act(skill, skill === 'float' ? 5 : 3.5)])
      .concat([fn(function(){ lesson.phase = 'try'; }), until(function(){ return lesson && lesson.phase === 'done'; }, 30)])
      .concat(swimSteps(teacher, spot, 8).slice(3)).concat(towelSteps(teacher, 8)), tsk);
    kidPlan(learner, [go(s.deck[0] + 8, s.deck[1], {speed: learner.speed}), until(function(){ return lesson && lesson.phase === 'try'; }, 40),
      fn(function(){ say(learner.id, 'Okay. My turn.'); }), wait(1)].concat(swimSteps(learner, spot, 5, skill).slice(1, 3))
      .concat(skill === 'cannonball' ? [] : [act(skill, skill === 'float' ? 4 : 3)])
      .concat([fn(function(){ finishLesson(); })]).concat(swimSteps(learner, spot, 8).slice(3)).concat(towelSteps(learner, 8)), lsk);
  }
  function finishLesson(){
    var L = lesson; if (!L) return;
    var m = MEM[L.learner.id], before = m[L.skill];
    m[L.skill] = Math.min(1, before + 0.14 + Math.random() * 0.12);
    var sk = SKILL[L.skill];
    if (m[L.skill] >= 1 && before < 1){
      var lines = {cannonball: [[L.learner.id, 'I did it! Did you see the splash?'], [L.teacher.id, 'Told you!']],
        float: [[L.learner.id, "I'm floating! Look!"], [L.teacher.id, 'Toes up. Perfect.']],
        handstand: [[L.learner.id, 'My legs were straight!'], [L.teacher.id, 'They were! Mostly!']]}[L.skill];
      convo(lines);
      if (!lv.hidden && Math.hypot(lv.x - L.learner.x, lv.y - L.learner.y) < 200) convo([['leva', 'Nice work, ' + NAME[L.learner.id] + '.']]);
      log(NAME[L.learner.id] + ' learned ' + sk.verb + ' from ' + NAME[L.teacher.id] + '.', L.learner.id);
    } else {
      var tries = {cannonball: [[L.learner.id, 'That was more of a belly flop.'], [L.teacher.id, 'Again! Tuck your knees.']],
        float: [[L.learner.id, 'I keep sinking.'], [L.teacher.id, 'Chin up. Breathe in.']],
        handstand: [[L.learner.id, 'Were my legs straight?'], [L.teacher.id, 'They were a little straight.']]}[L.skill];
      convo(tries);
      log(NAME[L.learner.id] + ' practiced ' + sk.verb + ' with ' + NAME[L.teacher.id] + '. Getting closer.', L.learner.id);
    }
    L.phase = 'done'; save();
    setTimeout(function(){ if (lesson === L) lesson = null; }, 4000);
  }
  function approach(k, target, near, dx, giveUp){
    return {k: 'custom', step: function(a, dt, st){
      st.el = (st.el || 0) + dt;
      if (giveUp() || st.el > 30){ st.failed = true; k.missed = true; return true; }
      st.re = (st.re || 0) - dt;
      var t = target();
      if (st.re <= 0 || !a.path || !a.path.length){ st.re = 1; var p = snap(a.mask, t.x + dx, t.y + 4); a.path = path(a.mask, a.x, a.y, p[0], p[1]); }
      a.moving = true; follow(a, dt, a.speed);
      if (Math.hypot(t.x - a.x, t.y - a.y) < near){ k.missed = false; return true; }
      return false;
    }};
  }
  function askLeva(k){
    // half the time it's about fishing now, until she's learned every catfish fact
    if (MEM.mel.fish < FISH.length && Math.random() < 0.55) return askFish(k);
    var q = QA[(MEM.mel.facts + Math.floor(Math.random() * 3)) % QA.length];
    kidPlan(k, [
      approach(k, function(){ return lv; }, 22, 14, function(){ return lv.hidden || !!B.rescue; }),
      fn(function(){
        if (k.missed) return;
        k.face = lv.x > k.x ? 'e' : 'w'; if (!lv.hidden && !B.rescue){ B.talking = Math.max(B.talking, 7); B.talkTo = k; B.talkWith = 'Mel'; }
        convo([['mel', 'leva? ' + q[0]], ['leva', q[1], 0, function(){
          MEM.mel.facts++;
          if (q[2] === 'test' && !B.rescue){ setTimeout(function(){ levaPlan(planTest('zero'), 'testing the zero depth for Mel'); }, 2500); }
        }]]);
        log('Mel asked leva: ' + q[0] + ' He told her.', 'mel');
      }),
      act('listen', 7),
      fn(function(){ if (MEM.mel.facts >= 3 && Math.random() < 0.5) convo([['mel', 'Em, did you know pH should be 7.2 to 7.8?'], ['m', 'Nerd.'], ['mel', 'Smart nerd.']]); })
    ].concat(towelSteps(k, 6)), 'asking leva a question');
  }
  function askFish(k){
    var i = MEM.mel.fish, q = FISH_QA[i];
    kidPlan(k, [
      approach(k, function(){ return lv; }, 22, 14, function(){ return lv.hidden || !!B.rescue; }),
      fn(function(){
        if (k.missed) return;
        k.face = lv.x > k.x ? 'e' : 'w'; if (!lv.hidden && !B.rescue){ B.talking = Math.max(B.talking, 7); B.talkTo = k; B.talkWith = 'Mel'; }
        convo([['mel', 'leva? ' + q[0]], ['leva', q[1], 0, function(){
          MEM.mel.fish = Math.max(MEM.mel.fish, i + 1); MEM.today.newFacts++; save(); boardDirty = true;
        }]]);
        log('Mel asked leva: ' + q[0] + ' Now she knows ' + (i + 1) + ' catfish facts.', 'mel');
      }),
      act('listen', 7),
      // and she tells Em, if Em's around
      fn(function(){ if (kids.m.here && !kids.m.inWater && Math.hypot(kids.m.x - k.x, kids.m.y - k.y) < 160) convo([['mel', 'Em! ' + FISH[i]], ['m', pick(EM_REACT)]]); })
    ].concat(towelSteps(k, 6)), 'asking leva about catfish');
  }
  function tellJoke(k){
    var j = JOKES[MEM.leva.jokes.length % JOKES.length];
    kidPlan(k, [
      approach(k, function(){ return lv; }, 22, -14, function(){ return lv.hidden || !!B.rescue; }),
      fn(function(){
        if (k.missed) return;
        k.face = lv.x > k.x ? 'e' : 'w'; if (!lv.hidden && !B.rescue){ B.talking = Math.max(B.talking, 9); B.talkTo = k; B.talkWith = 'Em'; }
        convo([['m', 'leva! ' + j[0]], ["leva", "I don't know. Why?"], ['m', j[1]], ['leva', "Ha. I'm keeping that one.", 0, function(){
          if (MEM.leva.jokes.indexOf(j[0]) < 0){ MEM.leva.jokes.push(j[0]); log('Em taught leva a joke. He is keeping it.', 'm'); }
        }]]);
      }),
      act('listen', 9)
    ].concat(towelSteps(k, 6)), 'telling leva a joke');
  }
  function trainAri(k){
    var trick = k.id === 'mel' ? 'sit' : 'paw';
    kidPlan(k, [
      approach(k, function(){ return ari; }, 18, 12, function(){ return ari.inWater || !!ari.hopping; }),
      fn(function(){
        if (k.missed){
          // Ari went in the pool instead. The kids tell on him.
          if (ari.inWater && !ari.noticed){ convo([[k.id, "leva! Ari's in the pool again!"]]); ari.noticeT = 99; log(NAME[k.id] + ' told on Ari.', k.id); }
          return;
        }
        ariPlan([act(null, 8)], 'playing with ' + NAME[k.id]);
        k.face = ari.x > k.x ? 'e' : 'w'; ari.face = k.x > ari.x ? 'e' : 'w';
        var p = MEM.ari[trick], ok = Math.random() < Math.max(0.3, p);
        MEM.ari[trick] = Math.min(1, p + (ok ? 0.2 : 0.1));
        var cmd = trick === 'sit' ? 'Ari, sit!' : 'Ari, shake!';
        var reply = ok ? (trick === 'sit' ? 'Did I do it?' : 'Like this?') : (trick === 'sit' ? 'Sit? I thought you said snack.' : 'Is it snack time?');
        // they bring treats in their pool bags. leva's rule: six a day.
        var treat = MEM.today.treats < TREAT_LIMIT;
        convo([[k.id, cmd], ['ari', reply, 0, function(){ if (ok) ari.act = trick === 'sit' ? 'sit' : 'happy'; heart(ari.x, ari.y); }],
          [k.id, treat ? (ok ? 'Good boy! Here you go.' : 'Close enough. Here you go.') : (ok ? 'Good boy! No more treats today, though.' : 'Close enough. Good boy.'), 0, function(){ if (treat) giveTreat(k); }],
          treat ? ['ari', pick(['Crunchy!', 'Best day ever!', 'Again! Again!'])] : ['ari', 'Worth a shot.']]);
        if (MEM.ari[trick] >= 1 && p < 1) log(NAME[k.id] + ' taught Ari to ' + (trick === 'sit' ? 'sit' : 'shake') + '. He tries it on leva now.', k.id);
        heart(k.x, k.y);
      }),
      act('listen', 6)
    ].concat(towelSteps(k, 6)), 'teaching Ari a trick');
  }
  // ---- volleyball ----
  // Em keeps the ball up by her towel and counts. Every session she gets a little better, so her record climbs
  // the more you come by. Mel plays too. When they're both free they play pepper, back and forth, and their
  // record together climbs as Mel's bump and Em's hands get better.
  var VB = null, VOLLEY_SPOT = [336, 326], RALLY_SPOTS = [[330, 324], [358, 324]];
  function volleySteps(k){
    var sp = snap(SMALL, VOLLEY_SPOT[0], VOLLEY_SPOT[1]);
    return [kidGo(k, sp[0], sp[1]), {k: 'custom', step: function(a, dt, st){
      if (!st.go){
        st.go = true; st.left = 11 + Math.random() * 6; st.count = 0; st.pause = 0;
        VB = {a: a, b: a, from: 0, t: 0, dur: 0.8, down: false}; a.face = 's';
        if (Math.random() < 0.6) say('m', pick(['Volleyball time!', 'Record is ' + MEM.m.volleyBest + '. Watch this.', 'Keep it up, keep it up...']));
      }
      if (!VB) return true;
      st.left -= dt;
      if (st.pause > 0){ st.pause -= dt; VB.t = 0; a.act = null; if (st.pause <= 0) VB.down = false; }
      else {
        VB.t += dt;
        if (VB.t >= VB.dur){
          VB.t = 0;
          var p = Math.min(0.97, 0.8 + MEM.m.volley * 0.17) - st.count * 0.003;
          if (Math.random() < p) st.count++;
          else { endVolley(a, st.count); st.count = 0; st.pause = 1.1; VB.down = true; }
        }
        a.act = VB.t < 0.16 ? 'wave' : null;
      }
      if (st.left <= 0 && st.pause <= 0){
        endVolley(a, st.count); VB = null; a.act = null;
        MEM.m.volleys++; MEM.m.volley = Math.min(1, MEM.m.volley + 0.035); save(); boardDirty = true;
        return true;
      }
      return false;
    }}];
  }
  function endVolley(k, n){
    if (n > MEM.today.volleyBest) MEM.today.volleyBest = n;
    if (n > MEM.m.volleyBest){
      MEM.m.volleyBest = n; save(); boardDirty = true;
      var near = !lv.hidden && !B.rescue && Math.hypot(lv.x - k.x, lv.y - k.y) < 170;
      convo([['m', n + ' in a row! New record!']].concat(kids.mel.here && !kids.mel.inWater ? [['mel', 'Whoa, Em!']] : []).concat(near ? [['leva', 'Nice hands, Em.']] : []));
      log('Em kept the volleyball up ' + n + ' times in a row. A new best.', 'm');
      witness('record');
    } else if (n >= 3 && Math.random() < 0.4) say('m', n + '! ' + pick(['Almost.', 'So close.', 'Again!']));
  }
  function startRally(em, mel, by){
    pickKid.lastRally = W.clock;
    var A = snap(SMALL, RALLY_SPOTS[0][0], RALLY_SPOTS[0][1]), Bp = snap(SMALL, RALLY_SPOTS[1][0], RALLY_SPOTS[1][1]);
    var R = {done: false}, a = by === mel ? 'mel' : 'm', b = a === 'm' ? 'mel' : 'm';
    var call = !MEM.m.rallyBest ? [[a, NAME[b] + '! Want to play pepper?'], [b, "Let's go! Bump, set, hit."]]
      : [[a, pick([NAME[b] + '! Pepper?', 'Rally time!', "Let's beat our record, " + NAME[b] + '.'])], [b, pick(['Okay!', "Let's go!", 'This time for sure.'])]];
    // if either one gets called off to something else before the first bump, the other one stops waiting
    var melIn = function(){ return mel.task === 'playing volleyball with Em' && mel.here && !mel.inWater; };
    var emIn = function(){ return em.task === 'playing volleyball with Mel' && em.here && !em.inWater; };
    kidPlan(em, [kidGo(em, A[0], A[1]),
      fn(function(){ em.face = 'e'; convo(call); }),
      until(function(){ return (Math.hypot(mel.x - Bp[0], mel.y - Bp[1]) < 5 && !mel.moving) || !melIn(); }, 25),
      {k: 'custom', step: function(a, dt, st){
        if (!st.go && (!melIn() || Math.hypot(mel.x - Bp[0], mel.y - Bp[1]) > 8)){ R.done = true; return true; }
        return rallyStep(dt, st, em, mel, R);
      }}
    ].concat(towelSteps(em, 6)), 'playing volleyball with Mel');
    kidPlan(mel, [kidGo(mel, Bp[0], Bp[1]), fn(function(){ mel.face = 'w'; }), until(function(){ return R.done || !emIn(); }, 45), fn(function(){ mel.act = null; })].concat(towelSteps(mel, 6)), 'playing volleyball with Em');
  }
  function rallyStep(dt, st, em, mel, R){
    if (!st.go){ st.go = true; st.left = 12 + Math.random() * 5; st.count = 0; st.pause = 0; st.best = 0; VB = {a: em, b: mel, from: 0, t: 0, dur: 1, down: false}; em.face = 'e'; mel.face = 'w'; witness('pepper'); }
    if (!VB){ R.done = true; return true; }
    st.left -= dt;
    if (st.pause > 0){ st.pause -= dt; VB.t = 0; VB.from = 0; if (st.pause <= 0) VB.down = false; em.act = mel.act = null; }
    else {
      VB.t += dt;
      if (VB.t >= VB.dur){
        VB.t = 0;
        // whoever it's coming to has to get it back
        var to = VB.from === 0 ? mel : em, p = to === mel ? 0.72 + MEM.mel.bump * 0.24 : 0.84 + MEM.m.volley * 0.12;
        if (Math.random() < p){ st.count++; VB.from = 1 - VB.from; }
        else { st.best = Math.max(st.best, st.count); st.count = 0; st.pause = 1.2; VB.down = true; }
      }
      em.act = VB.from === 0 && VB.t < 0.16 ? 'wave' : null; mel.act = VB.from === 1 && VB.t < 0.16 ? 'wave' : null;
    }
    if (st.left <= 0 && st.pause <= 0){
      st.best = Math.max(st.best, st.count);
      VB = null; em.act = mel.act = null; R.done = true;
      MEM.mel.bump = Math.min(1, MEM.mel.bump + 0.05); MEM.m.volley = Math.min(1, MEM.m.volley + 0.02);
      if (st.best > MEM.m.rallyBest){
        MEM.m.rallyBest = st.best;
        convo([['mel', st.best + ' back and forth!'], ['m', 'New record!']]);
        log('Em and Mel kept a volley going ' + st.best + ' times. A new record.', 'm');
        witness('record');
      } else convo([['mel', pick(['One more time?', 'I almost had it!', 'Your serve next time.'])], ['m', pick(['Tomorrow we beat it.', 'Good hustle.', 'Call the ball!'])]]);
      save(); boardDirty = true;
      return true;
    }
    return false;
  }
  // ---- Mel's singing ----
  // Her favorite songs are Freya Skye's. She hums on her towel, and if Ari's close he howls along.
  function singSteps(k){
    var st = {n: 0};
    return [toTowel(k),
      fn(function(){ k.face = 's'; say('mel', pick(['\u266a La la la \u266a', '\u266a Hmm hmm hmm \u266a', 'This one is my favorite! \u266a'])); MEM.mel.sings++; witness('sing'); }),
      act('sit', 9 + Math.random() * 4, {tick: function(dt){ st.n -= dt; if (st.n <= 0){ st.n = 0.55; fx.push({k: 'note', x: k.x + (Math.random() - 0.5) * 6, y: k.y - 12, t: 0, life: 1.9, c: Math.random() < 0.5 ? '#16876a' : '#FF2E88', s: Math.random() < 0.5 ? 1 : 2}); } }}),
      fn(function(){
        var howl = !ari.inWater && !ari.hidden && Math.hypot(ari.x - k.x, ari.y - k.y) < 90;
        if (howl){ convo([['ari', 'Awoooo!'], ['mel', 'Ari! You know the words!']]); witness('howl'); }
        if (howl || Math.random() < 0.35) log('Mel sang her favorite Freya Skye song on her towel.' + (howl ? ' Ari howled along.' : ''), 'mel');
        save(); boardDirty = true;
      })];
  }
  // ---- on the towels, they talk ----
  function chatter(){
    var f = FISH[Math.floor(Math.random() * Math.max(1, Math.min(MEM.mel.fish, FISH.length)))];
    var ariNear = !ari.inWater && !ari.hidden && Math.hypot(ari.x - TOWELS.m[0], ari.y - TOWELS.m[1]) < 80;
    var list = [
      [['m', "I wonder what Luke's doing right now."], ['mel', 'Probably waiting by the door for us.'], ['m', 'Best dog ever.'], ['mel', 'Best dog ever.']],
      [['mel', "Next time we go fishing, I'm catching a catfish."], ['m', 'You say that every time.'], ['mel', "And one time I'll be right!"]],
      [['m', 'Youth group was so fun this week.'], ['mel', 'Did they have snacks?'], ['m', 'They ALWAYS have snacks.']].concat(ariNear ? [['ari', 'Did somebody say snacks?']] : []),
      [['m', 'I kept the volleyball up ' + MEM.m.volleyBest + ' times in a row.'], ['mel', "I'm going to beat that."], ['m', 'After swimming. Deal.']],
      [['m', "I can't wait for soccer to start."], ['mel', "Me too. I'm bringing the orange slices."], ['m', 'You just want to eat the orange slices.'], ['mel', 'Yes.']],
      [['mel', 'Want to practice soccer when we get home?'], ['m', 'Yes! Luke can be goalie.'], ['mel', 'Luke is a terrible goalie.'], ['m', 'Luke is the BEST goalie. He just likes to chase the ball.']],
      [['mel', 'Em, did you know? ' + f], ['m', pick(EM_REACT)]],
      [['m', 'Mel, are you humming that song again?'], ['mel', "It's the best one!"]],
      [['m', 'At youth group we learned about Jesus feeding five thousand people with five loaves and two fish.'], ['mel', 'Fish? What kind?'], ['m', "It doesn't say."], ['mel', 'Probably catfish.']],
      [['mel', 'Did you bring the treats for Ari?'], ['m', 'In my bag. His ears are listening, though.']].concat(ariNear ? [['ari', 'My ears are ALWAYS listening.']] : []),
      [['m', "When I grow up I'm going to play volleyball. And be a lifeguard."], ['mel', "I'm going to be a fishing guide."], ['m', 'You already are one.']],
      [['m', 'Race you to the diving well!'], ['mel', 'Walking race?'], ['m', "Walking race. leva's watching."]]
    ];
    return pick(list);
  }
  function chatSteps(k){
    return [toTowel(k), fn(function(){ k.face = 's'; k.task = 'on her towel'; convo(chatter()); }), act('sit', 12 + Math.random() * 4)];
  }
  // Ari sits by a towel, very politely, until somebody opens a pool bag
  function begTreat(k){
    if (!k.here || k.inWater || k.task !== 'on her towel') return;
    if (MEM.today.treats < TREAT_LIMIT) convo([['ari', pick(['Is that a snack bag?', 'I smell treats.', 'Look how nicely I am sitting.'])], [k.id, pick(['Okay, one treat!', 'Fine. Just one.', 'How can I say no to that face?']), 0, function(){ giveTreat(k); }], ['ari', pick(['You are my favorite!', 'Crunchy!', 'Best day ever!'])]]);
    else convo([['ari', 'Is there... one more treat?'], [k.id, "No more today, Ari. leva's rule."], ['ari', 'Worth a shot.']]);
  }
  var TREAT_LIMIT = 6;
  // a treat flies from a pool bag to Ari
  function giveTreat(from){
    if (MEM.today.treats >= TREAT_LIMIT) return false;
    MEM.today.treats++; MEM.ari.treats++; boardDirty = true;
    fx.push({k: 'treat', x0: from ? from.x : ari.x + 16, y0: from ? from.y - 10 : ari.y - 24, t: 0, life: 0.55});
    if (MEM.today.treats === TREAT_LIMIT && !lv.hidden && !B.rescue) setTimeout(function(){ convo([['leva', "That's plenty of treats for one day, buddy."], ['ari', 'Plenty? Is that a number?']]); }, 1800);
    return true;
  }
  function leaveKid(k, why){
    if (!k.here) return;
    if (k.leaving) return;
    k.leaving = true; lesson = null; k.awayWhy = why || null;
    var steps = [];
    if (k.inWater){
      var ex = exitFor(k);
      steps = [{k: 'custom', step: function(a, dt, st){ return swimTo(a, dt, st, ex.water[0], ex.water[1], why === 'storm' || why === 'tornado' ? 16 : 12); }},
        {k: 'custom', step: function(a, dt, st){ if (!st.p){ st.p = snap(SMALL, ex.deck[0] + (k.id === 'm' ? -6 : 6), ex.deck[1]); } return hop(a, dt, st, st.p, 'hop', true); }},
        fn(function(){ k.inWater = false; k.pool = null; k.pose = 'walk'; })];
    }
    var away = {tornado: 'inside for the tornado warning', storm: 'waiting out the storm inside', snow: 'home. No swimming in the snow.', cold: 'home. Too cold to swim today.'}[why] || 'home for the night';
    if (k.id === 'm'){
      if (why === 'storm') convo([['m', 'Come on, Mel!'], ['mel', 'Can we come back after?'], ['leva', 'Thirty minutes after the last thunder.']]);
      else if (why === 'tornado') convo([['m', 'Come on, Mel. Inside.']]);
      else if (why === 'cold' || why === 'snow') convo([['m', "Too cold, leva! We're going home."], ['leva', 'Good call. See you on a warmer day.']]);
      else convo([['m', 'Bye leva! Bye Ari!'], ['leva', 'See you tomorrow. Walk, please.']]);
    }
    var bh = bathFor(k);
    kidPlan(k, steps.concat([go(bh.door[0], bh.door[1] + (k.id === 'm' ? -3 : 3), {speed: why === 'tornado' || why === 'storm' ? 18 : 12}), {k: 'straight', x: bh.inside[0], y: bh.inside[1], hide: true, speed: 12},
      fn(function(){ k.here = false; k.hidden = true; k.leaving = false; k.task = away; })]), why === 'tornado' || why === 'storm' ? 'heading inside' : 'heading home');
  }
  function arriveKid(k, walkIn){
    k.here = true; k.hidden = false; k.leaving = false;
    if (!walkIn){ var t = TOWELS[k.id]; k.x = t[0]; k.y = t[1]; kidPlan(k, [fn(function(){ k.face = 's'; }), act('sit', k.cool)], 'on her towel'); return; }
    var bi = bathFor(k); k.x = bi.inside[0]; k.y = bi.inside[1];
    kidPlan(k, [{k: 'straight', x: bi.door[0], y: bi.door[1], show: true, speed: 12}].concat(towelSteps(k, 5)), 'coming in');
    if (k.id === 'm'){
      var back = k.awayWhy, hr = new Date().getHours();
      if (back === 'storm') convo([['m', 'Is the storm over?'], ['leva', 'Thirty minutes since the last thunder. Come on in. Walk, please.']]);
      else if (back === 'tornado') convo([['m', 'Is it over?'], ['leva', 'Warning ended. Walk, please.']]);
      else convo([['m', hr < 12 ? 'Morning, leva!' : 'Hi leva! We are here!'], ['leva', (hr < 12 ? 'Morning.' : 'Hey, you two.') + ' Walk, please.']]);
    }
    k.awayWhy = null;
  }
  function stepKids(dt){
    var why = wxWhy(), stay = why === 'tornado' || why === 'storm';
    var open = api.isOpen() && !stay;
    ['m', 'mel'].forEach(function(id){
      var k = kids[id];
      if (open && !k.here && wxSettled() && familyIn(W.clock > 3 && !firstDay)) arriveKid(k, W.clock > 3 && !firstDay);
      // (not in the middle of a jump: she lands first, then heads out)
      if (!open && k.here && !k.leaving && !k.hopping) leaveKid(k, api.isOpen() ? why : null);
      if (!k.here) return;
      if (k.talkWave > 0) k.talkWave -= dt;
      if (k.talking > 0 && !k.hopping){ k.talking -= dt; k.moving = false; if (!k.inWater) k.face = 's'; }
      else if (runPlan(k, dt) === 'done') pickKid(k);
      // leva reminds anybody running on the deck
      if (k.moving && k.running && !k.inWater && !lv.hidden && !B.rescue && Math.hypot(lv.x - k.x, lv.y - k.y) < 150 && W.clock - B.walkRemind > 12){
        B.walkRemind = W.clock; k.running = false;
        if (k.plan && k.plan[k.si] && k.plan[k.si].k === 'go') k.plan[k.si].speed = k.speed;
        var lines = [['Walk, please.', 'Sorry, leva!'], ['Walking feet, ' + NAME[id] + '.', 'Okay!'], ['Easy. Wet deck.', 'Walking!']][Math.floor(Math.random() * 3)];
        convo([['leva', lines[0]], [id, lines[1]]], true);
        var before = MEM[id].run; MEM[id].run = Math.max(0.03, before * 0.75); MEM.today.reminders++;
        if (before >= 0.15 && MEM[id].run < 0.15) log(NAME[id] + ' walks on the deck now. Mostly. leva has been on her about it.', id);
      }
      // back on the deck, her goggles go back up on her forehead
      if (k.goggles && !k.inWater && !k.hopping) k.goggles = false;
      if (k.act === 'sit') k.pose = 'sit'; else if (k.act === 'float') k.pose = 'float'; else if (k.act === 'handstand') k.pose = 'handstand';
      else if (k.inWater) k.pose = 'swim'; else k.pose = 'walk';
    });
    // the first time this page sees them, they were already here: Grandma too, if it's past her usual time
    if (firstDay && kids.m.here && kids.mel.here){ firstDay = false; if (new Date().getHours() >= 11 && !gma.here && !MEM.today.gma) gmaAlreadyHere(); }
    stepYen(dt, open, why);
    stepGma(dt, open, why);
  }


  // ---------------- Yenny ----------------
  // Em and Mel's mom. She drives them over in the white Navigator, parks in the north lot, and stays all day:
  // coaches Em's volleyball, swims with Mel, brings out lunch and snacks, and always has a treat for Ari.
  // Ari loves leva. Ari loves Yenny more. She picks things up as the days go by, same as the girls:
  // new drills from coaching Em, the girls' favorite lunches, and pool sense from leva.
  var CAR_PARK = [454, 68], CAR_AISLE = 42, CAR_ROAD = 612, CAR_DOOR = [462, 66];
  var car = {state: 'gone', x: CAR_ROAD, y: -40, face: 's', path: null, unloaded: false};
  function carGo(pts, then){ car.path = pts.slice(); car.then = then || null; }
  function carCome(){ car.state = 'in'; car.x = CAR_ROAD; car.y = -40; car.face = 's'; car.unloaded = false; carGo([[CAR_ROAD, CAR_AISLE], [CAR_PARK[0], CAR_AISLE], [CAR_PARK[0], CAR_PARK[1]]], function(){ car.state = 'parked'; car.face = 's'; unload(); }); }
  function carLeave(){ car.state = 'out'; carGo([[CAR_PARK[0], CAR_AISLE], [CAR_ROAD, CAR_AISLE], [CAR_ROAD, -46]], function(){ car.state = 'gone'; }); }
  function carStep(dt){
    if (!car.path || !car.path.length) return;
    var p = car.path[0], dx = p[0] - car.x, dy = p[1] - car.y, d = Math.hypot(dx, dy);
    // easy into the stall, quicker on the road
    var sp = car.state === 'out' && car.path.length === 3 ? 10 : (car.path.length === 1 && car.state === 'in') ? 14 : 34, s = sp * dt;
    // backing out of the stall is still facing south
    if (!(car.state === 'out' && car.path.length === 3)) car.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n');
    if (d <= s){ car.x = p[0]; car.y = p[1]; car.path.shift(); if (!car.path.length && car.then){ var f = car.then; car.then = null; f(); } }
    else { car.x += dx / d * s; car.y += dy / d * s; }
  }
  // out of the car and across the lot to the front of the building, then in through the gate with the girls
  function unload(){
    yen.x = CAR_DOOR[0]; yen.y = CAR_DOOR[1]; yen.here = false; yen.lot = true; yen.hidden = false; yen.face = 'w';
    yen.task = 'parking the Navigator';
    setPlan(yen, [wait(1.2), {k: 'straight', x: CAR_DOOR[0], y: 84, show: true, speed: 12}, {k: 'straight', x: 548, y: 84, speed: 12}, {k: 'straight', x: 548, y: 218, speed: 12}, {k: 'straight', x: 543, y: 218, speed: 12}, fn(function(){ yen.hidden = true; yen.lot = false; }), wait(2.5), fn(function(){ car.unloaded = true; })]);
  }
  // after close: she walks back out to the car and they drive home
  function loadUp(){
    yen.lot = true; yen.x = 543; yen.y = 218; yen.hidden = false; yen.task = 'heading home';
    setPlan(yen, [{k: 'straight', x: 548, y: 218, show: true, speed: 12}, {k: 'straight', x: 548, y: 84, speed: 12}, {k: 'straight', x: CAR_DOOR[0], y: 84, speed: 12}, {k: 'straight', x: CAR_DOOR[0], y: CAR_DOOR[1], speed: 12}, fn(function(){ yen.hidden = true; yen.lot = false; }), wait(1.5), fn(function(){ carLeave(); })]);
  }
  // the girls come in once Mom has parked. On a fresh page during pool hours, everyone's already here.
  function familyIn(walk){
    if (!walk){ if (car.state !== 'parked'){ car.state = 'parked'; car.x = CAR_PARK[0]; car.y = CAR_PARK[1]; car.face = 's'; car.path = null; } car.unloaded = true; return true; }
    if (car.state === 'gone') carCome();
    return car.state === 'parked' && car.unloaded;
  }

  var yen = {id: 'yenny', x: 395, y: 336, face: 's', t: 0, mask: BIG, speed: 11, task: 'not at the pool yet', pose: 'walk', inWater: false, pool: null, hidden: true, here: false, cool: 3};
  ACT.yenny = yen;
  var YEN_START = {lastCoach: -10, lastFood: 40, lastSwim: 10, lastLeva: 30, lastAri: 0, lastTrio: -60};
  var YEN = Object.assign({}, YEN_START);
  // her beach towel, black and leopard like her suit, a little east of the girls
  var YEN_TOWEL = {day: [395, 336], band: [408, 126]};

  // lunch and snacks. She learns what the girls like best and packs it more often.
  // lunch is a walk over to Nutty Dip, Sandy's Sundaes, by the snack bar. They eat at the picnic tables, never on the deck.
  var LUNCH = [
    ['hot dogs', 'and lemonade'], ['grilled cheese', 'and fries'], ['chicken tenders', 'and fries'], ['hamburgers', 'and lemonade'], ['walking tacos', 'and cherry slushies']
  ];
  var TREATS = ['ice cream cones', 'twist cones with sprinkles', 'a hot fudge sundae to share', 'dip cones', 'blue raspberry slushies'];
  var NUTTY = {window: [392, 67], gate: [371, 92], seats: {yenny: [358, 80], m: [356, 73], mel: [357, 87]}};
  var SNACK = ['orange slices', 'pretzels', 'cheese sticks', 'frozen grapes', 'popsicles', 'granola bars', 'watermelon', 'cold water bottles'];
  var COACH_TIPS = [
    'Get under the ball, Em. Platform out, arms straight.',
    'Call it! Say "mine" every time.',
    'Push it up with your legs, not your arms.',
    'Set with your fingertips, like a window over your forehead.',
    'Eyes on the ball until it touches your hands.',
    'Feet first. Get there early, then play it.',
    "Quick feet! Little steps.",
    'Follow through to where you want it to go.'
  ];
  var YEN_QA = [
    ['How often should the girls put on sunscreen?', 'Every two hours, and right after they swim. Water washes it off faster than you think.', 'sun'],
    ['Is it okay for them to swim right after lunch?', "It is. That one's an old wives' tale. Rest if they feel full, but there's no rule."],
    ['How long do we wait after thunder?', 'Thirty minutes after the last thunder. Every time.'],
    ["Why do the girls' eyes get red?", 'Usually the pH. I test it all day. Goggles help, too.'],
    ['How much water should they drink out here?', 'More than they want to. A few big sips every time they get out.'],
    ['What do I watch for when Mel swims?', "Anybody upright and quiet who isn't getting anywhere. Drowning is usually silent. Stay close in the deep water."],
    ['Does chlorine hurt their suits?', 'Over time. A quick rinse in fresh water after swimming helps a lot.']
  ];
  function present(id){ var a = ACT[id]; return !!(a && a.here && !a.hidden && !a.leaving); }
  function girlFree(k){ return k.here && !k.hidden && !k.inWater && !k.leaving && !k.hopping && !(lesson && (lesson.teacher === k || lesson.learner === k)) && !(VB && (VB.a === k || VB.b === k || (VB.ring && VB.ring.indexOf(k) >= 0))) && (!k.plan || k.task === 'on her towel'); }
  function yenGo(x, y){ return go(x, y, {speed: yen.speed}); }
  function chairSteps(secs, task){
    var t = towelBand ? YEN_TOWEL.band : YEN_TOWEL.day;
    var g = go(t[0], t[1], {speed: yen.speed}); g.at = function(){ return towelBand ? YEN_TOWEL.band : YEN_TOWEL.day; };
    return [g, fn(function(){ yen.face = 's'; yen.task = task || 'on her towel, watching the girls'; }), act('sit', secs)];
  }
  function yenPlan(steps, task){ yen.task = task; setPlan(yen, steps); }
  function favLunch(){
    var f = MEM.yenny.likes, best = null, bv = -1;
    for (var k in f) if (f[k] > bv){ bv = f[k]; best = +k; }
    // the more she knows what they like, the more often it's that
    if (best !== null && Math.random() < Math.min(0.7, 0.2 + bv * 0.1)) return best;
    return Math.floor(Math.random() * LUNCH.length);
  }
  // over to Nutty Dip: everybody who's free walks to the window, orders, then sits at the picnic tables
  function nuttyRun(kind){
    YEN.lastFood = W.clock; MEM.today.nutty = (MEM.today.nutty || 0) + 1;
    var lunch = kind === 'lunch', i = lunch ? favLunch() : Math.floor(Math.random() * TREATS.length);
    var what = lunch ? LUNCH[i][0] + ' ' + LUNCH[i][1] : TREATS[i];
    var secs = 15, usual = lunch && MEM.yenny.nutty >= 3 && MEM.yenny.likes[i] >= 2;
    // a game with Mom ends for lunch; a game with somebody else doesn't
    var withMom = function(k){ return !!(VB && (VB.a === yen || VB.b === yen) && (VB.a === k || VB.b === k || (VB.ring && VB.ring.indexOf(k) >= 0))); };
    // when Mom calls lunch, the girls come, unless they're mid-jump or in a game with somebody else
    var girls = [kids.m, kids.mel].filter(function(k){ return k.here && !k.leaving && (lunch ? !k.hopping : true) && (lunch || girlFree(k) || k.inWater || k.park === true || /Grandma Sweetheart/.test(k.task || '') || withMom(k) || (lesson && (lesson.teacher === k || lesson.learner === k))) && !(VB && VB.a !== VB.b && !withMom(k) && (VB.a === k || VB.b === k)); });
    if (lesson && girls.some(function(k){ return lesson.teacher === k || lesson.learner === k; })) lesson = null;
    var task = lunch ? 'having lunch at Nutty Dip' : 'getting ice cream at Nutty Dip';
    function trip(a, isYen){
      var seat = NUTTY.seats[a.id], wx = NUTTY.window[0] + (a.id === 'm' ? -9 : a.id === 'mel' ? 9 : 0);
      var back = a.inWater ? swimSteps(a, a.pool === 'dive' ? 'dive' : a.pool === 'zero' ? 'zero' : 'lapS', 0.5).slice(3) : [];
      var gx = NUTTY.gate[0] + (a.id === 'm' ? -3 : a.id === 'mel' ? 3 : 0), sp = a.speed;
      return back.concat([
        go(gx, NUTTY.gate[1] + 12, {speed: sp}), fn(function(){ a.park = 'nutty'; }), {k: 'straight', x: gx, y: NUTTY.gate[1] - 2, speed: sp},
        {k: 'straight', x: wx, y: NUTTY.window[1], speed: sp}, fn(function(){ a.face = 'n'; }), act(null, 4),
        {k: 'straight', x: seat[0], y: seat[1], speed: sp}, fn(function(){ a.face = 's'; a.task = task; }), act('sit', secs),
        {k: 'straight', x: gx, y: NUTTY.gate[1] - 2, speed: sp}, {k: 'straight', x: gx, y: NUTTY.gate[1] + 12, speed: sp}, fn(function(){ a.park = false; })
      ]);
    }
    girls.forEach(function(k){ kidPlan(k, trip(k).concat(towelSteps(k, 6)), lunch ? 'walking to Nutty Dip for lunch' : 'walking to Nutty Dip for a treat'); });
    var call = lunch ? [['yenny', pick(['Girls! Lunch at Nutty Dip.', "Who's hungry? Nutty Dip, let's go.", 'Lunch time, girls. Out of the water and walk.'])]]
      : [['yenny', pick(['Who wants ice cream?', "Nutty Dip run. Who's in?", "I think we've earned a treat. Nutty Dip!"])]];
    if (kids.m.here) call.push(['m', lunch ? pick(["Finally! I'm starving.", 'Yes!']) : pick(['Me!', 'Twist cone!'])]);
    if (kids.mel.here) call.push(['mel', lunch ? pick(['Can I get a slushie?', 'Yay!']) : pick(['Sprinkles, please!', 'Me, me, me!'])]);
    convo(call);
    var steps = trip(yen, true);
    steps.splice(steps.length - 7, 0, fn(function(){
      convo([['yenny', usual ? 'Hi, Sandy. The usual, please.' : (lunch ? 'Hi! Can we get ' + what + ', please?' : 'Hi! ' + cap(what) + ', please.')]].concat(usual ? [['mel', 'She knows our order!']] : []));
    }));
    steps.push(fn(function(){
      if (lunch){
        var liked = Math.random() < 0.6 + (MEM.yenny.likes[i] || 0) * 0.05;
        MEM.yenny.likes[i] = (MEM.yenny.likes[i] || 0) + (liked ? 1 : 0);
        MEM.yenny.lunches++; MEM.today.lunch = 1;
        convo([[kids.m.here ? 'm' : 'mel', liked ? pick(['Can we get ' + LUNCH[i][0] + ' again tomorrow?', 'Best lunch ever.']) : pick(['That was good.', 'Thanks, Mom.'])], ['yenny', liked ? "Noted. You've got it." : 'Glad you liked it, sweetie.']]);
        log('Yenny took the girls to Nutty Dip for lunch: ' + what + '.', 'yenny');
      } else {
        MEM.yenny.snacks++; MEM.today.snacks = (MEM.today.snacks || 0) + 1;
        convo([['mel', pick(['Brain freeze!', 'Best. Treat. Ever.', 'Thank you, Mommy!'])]]);
        if (Math.random() < 0.6) log('Yenny and the girls walked over to Nutty Dip for ' + what + '.', 'yenny');
      }
      MEM.yenny.nutty++; save(); boardDirty = true;
    }));
    yenPlan(steps.concat(chairSteps(6)), lunch ? 'taking the girls to Nutty Dip for lunch' : 'taking the girls to Nutty Dip for a treat');
  }
  function foodRun(kind){
    YEN.lastFood = W.clock;
    var i = kind === 'lunch' ? favLunch() : Math.floor(Math.random() * SNACK.length);
    var what = kind === 'lunch' ? LUNCH[i][0] + ' ' + LUNCH[i][1] : SNACK[i];
    var t = towelBand ? YEN_TOWEL.band : YEN_TOWEL.day;
    yenPlan([
      fn(function(){ say('yenny', kind === 'lunch' ? 'I am grabbing the cooler from the car, girls.' : 'Be right back with a snack.'); }),
      go(PLACES.girls.door[0], PLACES.girls.door[1] + 6, {speed: yen.speed}), {k: 'straight', x: PLACES.girls.inside[0], y: PLACES.girls.inside[1], hide: true, speed: 12},
      act(null, 7, {hide: true}),
      fn(function(){ yen.carry = kind; }),
      {k: 'straight', x: PLACES.girls.door[0], y: PLACES.girls.door[1] + 6, show: true, speed: 12},
      go(t[0] - 8, t[1], {speed: yen.speed}),
      fn(function(){
        yen.face = 's';
        var girls = [kids.m, kids.mel].filter(function(k){ return k.here && !k.leaving; });
        convo([['yenny', kind === 'lunch' ? 'Girls! Lunch is here. ' + cap(what) + '.' : 'Snack time! I brought ' + what + '.']]);
        girls.forEach(function(k){
          if (girlFree(k) || k.inWater){
            var back = k.inWater ? swimSteps(k, k.pool === 'dive' ? 'dive' : k.pool === 'zero' ? 'zero' : 'lapS', 0.5).slice(3) : [];
            kidPlan(k, back.concat([toTowel(k), fn(function(){ k.face = 's'; }), act('sit', kind === 'lunch' ? 16 : 10)]), kind === 'lunch' ? 'having lunch with Mom' : 'having a snack');
          }
        });
        var em = kids.m.here, mel = kids.mel.here;
        var thanks = kind === 'lunch'
          ? [em ? ['m', pick(['Thanks, Mom!', 'Yes! I was starving.', 'Best mom ever.'])] : null, mel ? ['mel', pick(['Thank you, Mommy!', 'Ooh, my favorite!', 'Can Ari have a bite?'])] : null]
          : [mel ? ['mel', pick(['Thank you!', 'Yay!', 'Snacks!'])] : null, em ? ['m', pick(['Thanks, Mom.', 'Perfect timing.', 'You read my mind.'])] : null];
        convo(thanks.filter(Boolean));
        // they tell her how it was, and she remembers
        if (kind === 'lunch'){
          var liked = Math.random() < 0.6 + (MEM.yenny.likes[i] || 0) * 0.05;
          MEM.yenny.likes[i] = (MEM.yenny.likes[i] || 0) + (liked ? 1 : 0);
          if (liked && em) setTimeout(function(){ convo([['m', pick(['Can we have ' + LUNCH[i][0] + ' again tomorrow?', 'These are so good.'])], ['yenny', "Noted. I'll make them again."]]); }, 7000);
          MEM.yenny.lunches++; MEM.today.lunch = 1;
          log('Yenny brought the girls lunch: ' + what + '.', 'yenny');
        } else { MEM.yenny.snacks++; MEM.today.snacks = (MEM.today.snacks || 0) + 1; if (Math.random() < 0.5) log('Yenny brought out ' + what + '.', 'yenny'); }
        // somebody's nose found the cooler
        if (!ari.inWater && !ari.hidden && !ari.hopping && Math.random() < 0.8){
          var p = snap(SMALL, yen.x + 12, yen.y + 2); ari.lastBeg = W.clock;
          ariPlan([go(p[0], p[1], {speed: 24}), fn(function(){ ari.face = 'w'; }), act('sit', 2), fn(function(){ yenTreat(); }), act('happy', 3)], 'begging Yenny for a treat');
        }
        save(); boardDirty = true;
      }),
      act('sit', 2.5),
      fn(function(){ yen.carry = null; })
    ].concat(chairSteps(kind === 'lunch' ? 14 : 8, kind === 'lunch' ? 'having lunch with the girls' : 'sharing a snack with the girls')), kind === 'lunch' ? 'bringing the girls lunch' : 'bringing out a snack');
  }
  function yenTreat(){
    if (MEM.today.treats < TREAT_LIMIT){
      convo([['yenny', pick(['Here you go, Ari. Who is my good boy?', 'One for you, sweet boy.', 'I saved you one, Ari.']), 0, function(){ giveTreat(yen); heart(ari.x, ari.y); MEM.yenny.treats++; }],
        ['ari', pick(['Yenny is my favorite person!', 'Best. Person. Ever.', 'I knew you had one!'])]]);
    } else convo([['yenny', "Sorry, buddy. leva says that's enough for today."], ['ari', 'For you I would wait until tomorrow.']]);
  }
  // Ari spots her and runs over. Every time.
  function ariToYen(why){
    if (ari.inWater || ari.hidden || ari.hopping || !present('yenny') || yen.inWater) return false;
    ari.lastYen = W.clock;
    ariPlan([{k: 'custom', step: function(a, dt, st){
      st.el = (st.el || 0) + dt; if (st.el > 20 || !present('yenny')) return true;
      st.re = (st.re || 0) - dt;
      if (st.re <= 0 || !a.path || !a.path.length){ st.re = 1; var p = snap(SMALL, yen.x + 10, yen.y + 3); a.path = path(a.mask, a.x, a.y, p[0], p[1]); }
      a.moving = true; follow(a, dt, 28);
      return Math.hypot(yen.x - a.x, yen.y - a.y) < 14;
    }}, fn(function(){
      ari.face = yen.x < ari.x ? 'w' : 'e'; heart(ari.x, ari.y);
      if (why === 'hello') convo([['ari', pick(['Yenny! Yenny! Yenny!', 'She is HERE!', 'My favorite person!'])], ['yenny', pick(['Hi, Ari! I missed you too.', 'There is my handsome boy.', 'Hello, sweetheart. Did you behave for leva?'])]], true);
      else convo([['yenny', pick(['Hi, buddy. Want some pets?', 'Ari! Come here, you.', 'Who is the best beagle? You are.'])], ['ari', pick(['Ear scratches, please.', 'This is the best part of my day.', '*happy wiggle*'])]]);
    }), act('happy', 4)], why === 'hello' ? 'running to Yenny' : 'getting pets from Yenny');
    return true;
  }
  function coachEm(){
    var em = kids.m; YEN.lastCoach = W.clock;
    var A = snap(SMALL, RALLY_SPOTS[0][0], RALLY_SPOTS[0][1]), Bp = snap(SMALL, RALLY_SPOTS[1][0], RALLY_SPOTS[1][1]), R = {done: false};
    var tipsKnown = Math.min(COACH_TIPS.length, MEM.yenny.tips);
    var emOut = em.inWater ? swimSteps(em, em.pool === 'dive' ? 'dive' : em.pool === 'zero' ? 'zero' : 'lapS', 0.5).slice(3) : [];
    kidPlan(em, emOut.concat([kidGo(em, A[0], A[1]), fn(function(){ em.face = 'e'; }), until(function(){ return R.done || R.go; }, 40), until(function(){ return R.done; }, 40), fn(function(){ em.act = null; })]).concat(towelSteps(em, 6)), 'practicing volleyball with Mom');
    yenPlan([yenGo(Bp[0], Bp[1]), fn(function(){ yen.face = 'w'; convo([['yenny', pick(['Em! Want to work on your passing?', 'Coach is here. Grab the ball, Em.', 'Ten minutes of drills, then you can swim.'])], ['m', pick(['Yes!', "Let's go, Coach.", 'Okay, okay!'])]]); }),
      until(function(){ return Math.hypot(em.x - A[0], em.y - A[1]) < 5 && !em.moving || !em.here; }, 35),
      {k: 'custom', step: function(a, dt, st){
        if (!st.go){
          if (!em.here || em.inWater || em.task !== 'practicing volleyball with Mom' || Math.hypot(em.x - A[0], em.y - A[1]) > 8){ R.done = true; return true; }
          st.go = true; R.go = true; st.left = 14 + Math.random() * 6; st.count = 0; st.best = 0; st.pause = 0; st.tip = 3;
          VB = {a: em, b: yen, from: 1, t: 0, dur: 1, down: false}; em.face = 'e'; yen.face = 'w';
        }
        if (!VB){ R.done = true; return true; }
        st.left -= dt; st.tip -= dt;
        if (st.tip <= 0){ st.tip = 5 + Math.random() * 3; say('yenny', COACH_TIPS[Math.floor(Math.random() * tipsKnown)]); }
        if (st.pause > 0){ st.pause -= dt; VB.t = 0; VB.from = 1; if (st.pause <= 0) VB.down = false; em.act = yen.act = null; }
        else {
          VB.t += dt;
          if (VB.t >= VB.dur){
            VB.t = 0;
            // Mom puts it right where Em needs it; Em has to pass it back
            var p = VB.from === 1 ? 0.8 + MEM.m.volley * 0.17 : 0.97;
            if (Math.random() < p){ st.count++; VB.from = 1 - VB.from; }
            else { st.best = Math.max(st.best, st.count); st.count = 0; st.pause = 1.2; VB.down = true; if (Math.random() < 0.5) say('yenny', pick(['Shake it off. Again.', "That's okay, reset.", 'Good effort! Feet first.'])); }
          }
          em.act = VB.from === 0 && VB.t < 0.16 ? 'wave' : null; yen.act = VB.from === 1 && VB.t < 0.16 ? 'wave' : null;
        }
        if (st.left <= 0 && st.pause <= 0){
          st.best = Math.max(st.best, st.count); VB = null; em.act = yen.act = null; R.done = true;
          // a coach makes you better faster than practicing alone, and the coach learns a new drill now and then
          MEM.m.volley = Math.min(1, MEM.m.volley + 0.04); MEM.yenny.coached++;
          if (MEM.yenny.coached % 3 === 0 && MEM.yenny.tips < COACH_TIPS.length){ MEM.yenny.tips++; log('Yenny worked a new drill into practice with Em.', 'yenny'); }
          convo([['yenny', st.best >= 8 ? 'That was ' + st.best + ' in a row. You are getting so good, Em.' : pick(['Good work today. Proud of you.', 'Better every day, Em.', 'Nice hustle. Water break!'])], ['m', pick(['Thanks, Coach.', 'Thanks, Mom!', 'Again tomorrow?'])]]);
          if (st.best >= 8) log('Yenny coached Em through ' + st.best + ' passes in a row.', 'yenny');
          save(); boardDirty = true; witness('pepper');
          return true;
        }
        return false;
      }}].concat(chairSteps(8)), 'coaching Em at volleyball');
  }
  // all three in a triangle, bump, set, over
  function trio(){
    var em = kids.m, mel = kids.mel; YEN.lastTrio = W.clock; pickKid.lastRally = W.clock;
    var A = snap(SMALL, 330, 322), Bp = snap(SMALL, 358, 322), C = snap(SMALL, 344, 336), R = {done: false};
    var role = function(k, p, task){ kidPlan(k, [kidGo(k, p[0], p[1]), until(function(){ return R.done; }, 50), fn(function(){ k.act = null; })].concat(towelSteps(k, 6)), task); };
    role(em, A, 'playing volleyball with Mom and Mel'); role(mel, Bp, 'playing volleyball with Mom and Em');
    yenPlan([yenGo(C[0], C[1]), fn(function(){ yen.face = 'n'; convo([['yenny', pick(['Girls! Three-person pepper. Who is in?', 'Circle up, you two. Keep it off the deck.'])], ['mel', pick(['Me!', 'I am in!'])], ['m', 'Bump, set, hit.']]); }),
      until(function(){ return [em, mel].every(function(k){ return !k.moving && k.here && !k.inWater; }) || !em.here || !mel.here; }, 25),
      {k: 'custom', step: function(a, dt, st){
        var ring = [em, mel, yen];
        if (!st.go){
          if (!em.here || !mel.here || em.inWater || mel.inWater){ R.done = true; return true; }
          st.go = true; st.left = 15 + Math.random() * 5; st.count = 0; st.best = 0; st.pause = 0;
          VB = {a: em, b: yen, ring: ring, i: 2, t: 0, dur: 1.05, down: false}; em.face = 'e'; mel.face = 'w'; yen.face = 'n';
        }
        if (!VB || !VB.ring){ R.done = true; return true; }
        st.left -= dt;
        if (st.pause > 0){ st.pause -= dt; VB.t = 0; if (st.pause <= 0) VB.down = false; ring.forEach(function(k){ k.act = null; }); }
        else {
          VB.t += dt;
          if (VB.t >= VB.dur){
            VB.t = 0;
            var to = ring[(VB.i + 1) % 3], p = to === mel ? 0.74 + MEM.mel.bump * 0.22 : to === em ? 0.85 + MEM.m.volley * 0.12 : 0.96;
            if (Math.random() < p){ st.count++; VB.i = (VB.i + 1) % 3; }
            else { st.best = Math.max(st.best, st.count); st.count = 0; st.pause = 1.2; VB.down = true; }
          }
          ring.forEach(function(k, j){ k.act = j === VB.i && VB.t < 0.16 ? 'wave' : null; });
        }
        if (st.left <= 0 && st.pause <= 0){
          st.best = Math.max(st.best, st.count); VB = null; ring.forEach(function(k){ k.act = null; }); R.done = true;
          MEM.mel.bump = Math.min(1, MEM.mel.bump + 0.04); MEM.m.volley = Math.min(1, MEM.m.volley + 0.02);
          if (st.best > (MEM.yenny.trioBest || 0)){ MEM.yenny.trioBest = st.best; convo([['mel', st.best + '! That is our record!'], ['yenny', 'Family record. I love it.']]); log('Yenny, Em and Mel kept the ball up ' + st.best + ' times. A family record.', 'yenny'); witness('record'); }
          else convo([['yenny', pick(['Great teamwork, girls.', 'That was so fun. Water break.', 'Mel, your bump is getting so good.'])], ['m', pick(['Again later?', 'Good game.'])]]);
          save(); boardDirty = true;
          return true;
        }
        return false;
      }}].concat(chairSteps(8)), 'playing volleyball with the girls');
  }
  function swimWithMel(){
    var mel = kids.mel; YEN.lastSwim = W.clock; MEM.yenny.swims++;
    kidPlan(mel, swimSteps(mel, 'zero', 22).concat(towelSteps(mel, 6)), 'swimming with Mom');
    var steps = swimSteps(yen, 'zero', 22);
    steps.splice(2, 0, fn(function(){ convo([['yenny', pick(['Mel, show me your back float!', 'Race you to the mushroom, Mel.', 'Okay, sweetie. Hold my hands and kick.'])], ['mel', pick(['Watch me, Mommy!', 'Okay!', 'I am a fish!'])]]); }));
    yenPlan(steps.concat(chairSteps(8)), 'swimming with Mel in the zero depth');
  }
  function visitLeva(){
    YEN.lastLeva = W.clock;
    var learn = MEM.yenny.facts < YEN_QA.length && Math.random() < 0.6, q = YEN_QA[MEM.yenny.facts % YEN_QA.length];
    yenPlan([approach(yen, function(){ return lv; }, 24, 16, function(){ return lv.hidden || !!B.rescue; }),
      fn(function(){
        if (yen.missed) return;
        yen.face = lv.x > yen.x ? 'e' : 'w'; if (!lv.hidden && !B.rescue){ B.talking = Math.max(B.talking, 8); B.talkTo = yen; B.talkWith = 'Yenny'; }
        if (learn) convo([['yenny', 'leva, can I ask you something? ' + q[0]], ['leva', q[1], 0, function(){ MEM.yenny.facts = Math.max(MEM.yenny.facts, YEN_QA.indexOf(q) + 1); save(); boardDirty = true; }], ['yenny', pick(['Thank you. That helps.', 'Good to know. Thank you, leva.', 'You always know.'])]]);
        else convo(pick([
          [['yenny', 'Thank you for keeping an eye on the girls, leva.'], ['leva', 'Always. They make the deck more fun.']],
          [['yenny', 'I brought you a lemonade. Oh. Right.'], ['leva', 'It is the thought that counts. Thank you.']],
          [['yenny', 'The water looks beautiful today.'], ['leva', "Thank you. pH is right where I want it."]],
          [['yenny', 'How is your day going, leva?'], ['leva', 'Good. Leaves, tests, and one beagle. The usual.']]
        ]));
        if (learn) log('Yenny asked leva: ' + q[0] + ' He told her.', 'yenny');
      }), act('listen', 8)].concat(chairSteps(8)), 'talking with leva');
  }
  function pickYen(){
    if (!api.isOpen()) return;
    var open = !bandNight(), em = kids.m, mel = kids.mel, r = Math.random(), hr = new Date().getHours();
    var gone = !em.here && !mel.here;
    if (gone) return yenPlan(chairSteps(10), 'on her towel');
    // lunch around noon, snacks in the afternoon
    var lunchTime = hr >= 11 && hr < 14 && !MEM.today.lunch, snackTime = hr >= 14 && (MEM.today.snacks || 0) < 4 && W.clock - YEN.lastFood > 160;
    if ((lunchTime || snackTime || (DO && W.clock - YEN.lastFood > 120 && r < 0.3)) && okOut()) return lunchTime ? nuttyRun('lunch') : (Math.random() < 0.55 ? nuttyRun('snack') : foodRun('snack'));
    if (open && girlFree(em) && girlFree(mel) && r < 0.2 && W.clock - YEN.lastTrio > 140) return trio();
    if (open && girlFree(em) && r < 0.45 && W.clock - YEN.lastCoach > 75) return coachEm();
    if (girlFree(mel) && r < 0.6 && W.clock - YEN.lastSwim > 90 && !chilly()) return swimWithMel();
    if (!lv.hidden && !B.rescue && B.talking <= 0 && r < 0.72 && W.clock - YEN.lastLeva > 120) return visitLeva();
    if (r < 0.85 && W.clock - (ari.lastYen || -99) > 45 && ariToYen('pets')) return yenPlan([until(function(){ return ari.task !== 'getting pets from Yenny'; }, 16)].concat(chairSteps(6)), 'petting Ari');
    yenPlan(chairSteps(10 + Math.random() * 10), pick(['on her towel, watching the girls', 'reading on her towel', 'soaking up some sun']));
  }
  function arriveYen(walkIn){
    yen.here = true; yen.hidden = false; yen.leaving = false; yen.lot = false;
    if (!walkIn){ var t = towelBand ? YEN_TOWEL.band : YEN_TOWEL.day; yen.x = t[0]; yen.y = t[1]; yenPlan([fn(function(){ yen.face = 's'; }), act('sit', yen.cool)], 'on her towel, watching the girls'); return; }
    yen.x = PLACES.girls.inside[0]; yen.y = PLACES.girls.inside[1] + 6;
    yenPlan([{k: 'straight', x: PLACES.girls.door[0], y: PLACES.girls.door[1] + 6, show: true, speed: 12}, fn(function(){ convo([['yenny', pick(['Good morning, leva!', 'Hi, leva. We made it.', 'Hello, everybody!'])]].concat(lv.hidden ? [] : [['leva', 'Morning, Yenny.']])); setTimeout(function(){ ariToYen('hello'); }, 800); })].concat(chairSteps(6)), 'coming in with the girls');
  }
  function stepYen(dt, open, why){
    carStep(dt);
    if (yen.lot){ runPlan(yen, dt); return; }
    var stay = why === 'tornado' || why === 'storm';
    if (open && !yen.here && kids.m.here) arriveYen(W.clock > 3 && car.unloaded && kids.m.task === 'coming in');
    if (!open && yen.here && !yen.leaving && !yen.hopping){
      if (why === 'storm' && yen.task !== 'heading inside') convo([['yenny', 'Everybody out of the water. Inside, girls.']], true);
      leaveKid(yen, api.isOpen() ? why : null);
    }
    if (!yen.here){
      // everyone's home safe and the girls are out: back to the car
      if (!stay && !kids.m.here && !kids.mel.here && car.state === 'parked' && car.unloaded && !car.loading){ car.loading = true; loadUp(); }
      if (car.state === 'gone') car.loading = false;
      if (yen.plan) runPlan(yen, dt);
      return;
    }
    if (yen.talking > 0 && !yen.hopping){ yen.talking -= dt; yen.moving = false; if (!yen.inWater) yen.face = 's'; }
    else if (runPlan(yen, dt) === 'done') pickYen();
    if (yen.act === 'sit') yen.pose = 'sit'; else if (yen.act === 'float') yen.pose = 'float'; else if (yen.inWater) yen.pose = 'swim'; else yen.pose = 'walk';
  }
  function drawCar(c){
    if (car.state === 'gone') return;
    // a full-size SUV, a little bigger than the other cars, and it fits in its stall with room on both sides
    var X = Math.round(car.x * 2), Y = Math.round(car.y * 2), side = car.face === 'e' || car.face === 'w';
    var L = 40, Wd = 22, w = side ? L : Wd, h = side ? Wd : L, x = X - w / 2, y = Y - h / 2, f = car.face, glass = '#2d3a4a';
    function r(ax, ay, aw, ah, col){ c.fillStyle = col; c.fillRect(x + ax, y + ay, aw, ah); }
    c.fillStyle = 'rgba(12,14,28,.25)'; c.fillRect(x + 3, y + 3, w, h);
    r(-1, -1, w + 2, h + 2, '#26262c'); r(0, 0, w, h, '#f2f3f6');
    if (side) r(0, h - 3, w, 3, '#d9dce3'); else r(w - 3, 0, 3, h, '#d9dce3');
    if (!side){
      var s1 = f === 's';
      r(3, s1 ? h - 14 : 6, w - 6, 8, glass);                    // windshield
      r(3, s1 ? 3 : h - 8, w - 6, 5, glass);                     // rear glass
      r(4, s1 ? 9 : 15, w - 8, h - 24, '#ffffff');              // roof
      r(4, s1 ? 10 : 16, 1, h - 26, '#9aa0ab'); r(w - 5, s1 ? 10 : 16, 1, h - 26, '#9aa0ab');   // roof rails
      r(1, s1 ? h - 3 : 1, 4, 2, '#fff6c8'); r(w - 5, s1 ? h - 3 : 1, 4, 2, '#fff6c8');            // headlights
      r(1, s1 ? 1 : h - 3, 4, 2, '#d7263b'); r(w - 5, s1 ? 1 : h - 3, 4, 2, '#d7263b');            // taillights
      r(-2, s1 ? h - 15 : 12, 2, 3, '#26262c'); r(w, s1 ? h - 15 : 12, 2, 3, '#26262c');          // mirrors
    } else {
      var e1 = f === 'e';
      r(e1 ? w - 14 : 6, 3, 8, h - 6, glass);
      r(e1 ? 3 : w - 8, 3, 5, h - 6, glass);
      r(e1 ? 9 : 15, 4, w - 24, h - 8, '#ffffff');
      r(e1 ? 10 : 16, 4, w - 26, 1, '#9aa0ab'); r(e1 ? 10 : 16, h - 5, w - 26, 1, '#9aa0ab');
      r(e1 ? w - 3 : 1, 1, 2, 4, '#fff6c8'); r(e1 ? w - 3 : 1, h - 5, 2, 4, '#fff6c8');
      r(e1 ? 1 : w - 3, 1, 2, 4, '#d7263b'); r(e1 ? 1 : w - 3, h - 5, 2, 4, '#d7263b');
      r(e1 ? w - 15 : 12, -2, 3, 2, '#26262c'); r(e1 ? w - 15 : 12, h, 3, 2, '#26262c');
    }
  }
  function drawYen(c){
    if (yen.hidden || (walled(yen.x, yen.y) && yen.x < 541) || (!yen.here && !yen.lot)) return;
    var X = yen.x * 2, Y = yen.y * 2 - (yen.lift || 0) * 2, f = Math.floor(yen.t * 4) % 2;
    if (yen.hopping){ spr(c, 'y_s' + f, X, Y); return; }
    if (yen.pose === 'float'){ spr(c, 'y_float', X, Y); ripple(c, X, Y + 1, 20); return; }
    if (yen.inWater){ spr(c, 'y_swim' + (Math.floor(T * 2.4 + 0.25) % 2), X, Y); ripple(c, X, Y + 1, 14); return; }
    shadow(c, X, Y, 9);
    if (yen.pose === 'sit' && !(yen.talkWave > 0)){ spr(c, 'y_sit', X, Y); if (yen.carry) cooler(c, X + 10, Y - 4); return; }
    if (yen.act === 'wave' || yen.talkWave > 0){ spr(c, 'y_wave', X, Y); return; }
    spr(c, 'y_' + yen.face + (yen.moving ? f : ''), X, Y);
    if (yen.carry) cooler(c, X + (yen.face === 'w' ? -10 : 9), Y - 16);
  }
  // the little red cooler bag she carries lunch in
  function cooler(c, x, y){
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = '#26262c'; c.fillRect(x - 1, y - 1, 10, 9);
    c.fillStyle = '#d7263b'; c.fillRect(x, y, 8, 7);
    c.fillStyle = '#ffffff'; c.fillRect(x, y + 2, 8, 2);
    c.fillStyle = '#26262c'; c.fillRect(x + 2, y - 3, 4, 1); c.fillRect(x + 2, y - 3, 1, 2); c.fillRect(x + 5, y - 3, 1, 2);
  }
  function drawYenTowel(ctx){
    if (!yen.here) return;
    var p = towelBand ? YEN_TOWEL.band : YEN_TOWEL.day, x = Math.round(p[0] - 6), y = Math.round(p[1] - 13);
    ctx.fillStyle = 'rgba(20,24,40,.18)'; ctx.fillRect(x + 1, y + 1, 12, 17);
    ctx.fillStyle = '#1c1716'; ctx.fillRect(x, y, 12, 17);
    ctx.fillStyle = '#c99250';
    for (var yy = 0; yy < 17; yy++) for (var xx = 0; xx < 12; xx++) if ((xx * 3 + yy * 5) % 7 === 0) ctx.fillRect(x + xx, y + yy, 1, 1);
    ctx.fillStyle = '#ffffff'; for (var i = 0; i < 12; i += 2){ ctx.fillRect(x + i, y, 1, 1); ctx.fillRect(x + i, y + 16, 1, 1); }
  }


  // ---------------- coming and going ----------------
  // Everybody comes onto the deck and leaves it through their own bathhouse: girls and moms through the girls'
  // bathhouse at the north end of the building, boys through the boys' at the south end.
  function bathFor(a){ return PLACES[a.boy ? 'boys' : 'girls']; }
  // On a fresh page the family is already here, or already home. That waits for the real weather to come in (a few
  // seconds at most), so nobody gets put on the deck and then sent home because it turns out to be too cold.
  var wxT0 = Date.now(), firstDay = true;
  function wxSettled(){ return !window.PoolWeather || !!(WXS() || window.PoolWeather.failed) || Date.now() - wxT0 > 5000; }

  // ---------------- Grandma Sweetheart ----------------
  // Em and Mel's great grandma, and the sweetest grandma on the planet. Every day she drives up in her gold Cutlass,
  // parks right next to the Navigator, and walks down past the front door to her bench. It sits on the grass by the
  // bike path, under the tree, just outside the fence from the girls' towels, facing the pool. She lets the kids come
  // to the fence to see her, and they always do, because she brings the snacks. At the end of the day she walks
  // back out with the family and follows the Navigator home. She loves every
  // one of her grandkids and great grandkids, the ones here and the ones in Fort Wayne, Raleigh, South Carolina,
  // Florida and Michigan, and she talks about them all. She picks things up as the days go by: what each girl likes
  // best, their news, and a little about the pool from leva.
  var GMA_STALL = [470, 68], GMA_DOOR = [478, 66];
  // the way in and out for everybody from the north lot: along the drive beside the building to the front door under the sign
  var FRONT_DOOR = [543, 218], FROM_NORTH = [[548, 84], [548, 218], FRONT_DOOR];
  // her bench: on the grass by the bike path, next to the tree, just outside the fence from the girls' towels. It faces
  // the pool, so she sits with her back to us, watching the water.
  var BENCH = {x: 375, y: 397, w: 26}, GMA_SEAT = [382, 402];
  // her walk from the front door: down the walk to the south lot, across, and onto the grass to her bench
  var TO_BENCH = [[548, 381], [426, 381], [426, 400], [404, 401]];
  // where folks stand when they come see her: at the fence, right in front of her
  var SPOTS_G = {m: [378, 389], mel: [390, 389], ari: [399, 390], yenny: [366, 389]};
  var cut = {state: 'gone', x: CAR_ROAD, y: -40, face: 's', path: null};
  var gma = {id: 'gma', x: GMA_SEAT[0], y: GMA_SEAT[1], face: 'n', t: 0, mask: BIG, speed: 9, task: 'at home', pose: 'walk', inWater: false, pool: null, hidden: true, here: false, lot: false};
  ACT.gma = gma;
  var GMA = {lastCall: -40, lastAri: 0, lastYen: 30, lastNews: 20, lastWalk: 60, lastLeva: 50, lastHum: 0, due: 25 + Math.random() * 40};
  var GMA_SNACK = [
    'chocolate chip cookies, still a little warm', 'banana bread', 'peanut butter and jelly sandwiches cut in triangles', 'fresh strawberries',
    'lemonade from her big thermos', 'cheese and crackers', 'homemade snickerdoodles', 'apple slices with caramel', 'little turkey sandwiches', 'rice crispy treats'
  ];
  var GMA_FOLKS = [
    ['Fort Wayne', 'The Fort Wayne kids sent me pictures from their ball game. They are getting so big.'],
    ['Raleigh', 'My Raleigh grandbabies called last night. I could hear the little one singing in the background.'],
    ['South Carolina', 'I am going down to see my South Carolina family next month. I already started baking.'],
    ['Florida', 'The Florida bunch say it is too hot to go outside. I told them to come up here and swim with you girls.'],
    ['Michigan', 'Got a card in the mail from my Michigan grandkids. Crayon hearts all over it.'],
    ['great grandkids', 'Another great grandbaby picture came today. I put it on the fridge with all the others. The fridge is full.']
  ];
  // what she picks up from leva, a little at a time
  var GMA_QA = [
    ['leva, honey, why do you test that water so often?', 'Sun and swimmers use up the chlorine. I check so it stays safe all day.'],
    ['Is it too hot for the girls out here today?', 'Shade breaks and lots of water. I remind them every time they get out.'],
    ['Why can Ari not go in the pool?', 'Chlorine is hard on his ears and his skin. He does not agree with me.'],
    ['What do you do when it thunders?', 'Everybody out and inside until thirty minutes after the last thunder.']
  ];
  var GMA_HUM = ['Amazing Grace', 'Jesus Loves Me', 'How Great Thou Art', 'This Little Light of Mine', 'In the Garden'];
  function gmaPlan(steps, task){ gma.task = task; setPlan(gma, steps); }
  function walkTo(pts, speed){ return pts.map(function(p){ return {k: 'straight', x: p[0], y: p[1], show: true, speed: speed || gma.speed}; }); }
  function onBench(secs, task){ return [{k: 'straight', x: GMA_SEAT[0], y: GMA_SEAT[1], speed: gma.speed}, fn(function(){ gma.face = 'n'; gma.task = task || 'on her bench by the bike path'; }), act('sit', secs)]; }
  function visiting(k){ return /^(visiting|going to see) Grandma/.test(k.task || ''); }

  // the car: in off the street, down the north lot aisle, and into the stall right next to the Navigator
  function cutGo(pts, then){ cut.path = pts.slice(); cut.then = then || null; }
  function cutCome(){ cut.state = 'in'; cut.x = CAR_ROAD; cut.y = -40; cut.face = 's'; cutGo([[CAR_ROAD, CAR_AISLE], [GMA_STALL[0], CAR_AISLE], GMA_STALL], function(){ cut.state = 'parked'; cut.face = 's'; gmaOut(); }); }
  function cutLeave(){ cut.state = 'out'; cutGo([[GMA_STALL[0], CAR_AISLE], [CAR_ROAD, CAR_AISLE], [CAR_ROAD, -46]], function(){ cut.state = 'gone'; }); }
  function cutStep(dt){
    if (!cut.path || !cut.path.length) return;
    var p = cut.path[0], dx = p[0] - cut.x, dy = p[1] - cut.y, d = Math.hypot(dx, dy);
    // nice and slow in the lot, backing out still facing south
    var s = (cut.state === 'out' && cut.path.length === 3 ? 9 : cut.path.length === 1 && cut.state === 'in' ? 12 : 30) * dt;
    if (!(cut.state === 'out' && cut.path.length === 3)) cut.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n');
    if (d <= s){ cut.x = p[0]; cut.y = p[1]; cut.path.shift(); if (!cut.path.length && cut.then){ var f = cut.then; cut.then = null; f(); } }
    else { cut.x += dx / d * s; cut.y += dy / d * s; }
  }
  // out of the Cutlass, down the drive past the front door, across the south lot and onto the grass to her bench
  function gmaHello(){
    return fn(function(){
      convo([['gma', pick(['Yoo-hoo! Grandma is here!', 'Good morning, my sweethearts!', 'Hello, hello! Grandma made it.'])]].concat(kids.m.here || kids.mel.here ? [[kids.mel.here ? 'mel' : 'm', pick(['Grandma!', 'Hi, Grandma Sweetheart!', "Grandma's here!"])]] : []));
      if (!lv.hidden && !B.rescue) setTimeout(function(){ convo([['leva', 'Morning, Grandma Sweetheart.']]); }, 3500);
    });
  }
  function gmaOut(){
    gma.x = GMA_DOOR[0]; gma.y = GMA_DOOR[1]; gma.hidden = false; gma.here = true; gma.lot = true; gma.leaving = false; gma.face = 's';
    gmaPlan([wait(1.5)].concat(walkTo([[GMA_DOOR[0], 84], [548, 84], [548, 218]].concat(TO_BENCH)), [fn(function(){ gma.lot = false; }), gmaHello(), fn(function(){
      log('Grandma Sweetheart drove up in her gold Cutlass, parked next to the Navigator, and walked over to her bench by the bike path.', 'gma');
    })], onBench(8)), 'walking in from her car');
  }
  // in a storm she goes inside with the family, in the front door, and comes right back out after
  function gmaInside(){
    gma.lot = true;
    gmaPlan(walkTo(TO_BENCH.slice().reverse().concat([[548, 218], FRONT_DOOR])).concat([fn(function(){ gma.here = false; gma.hidden = true; gma.lot = false; gma.leaving = false; gma.task = 'inside with the family until the storm passes'; })]), 'heading inside with the family');
  }
  function gmaBackOut(){
    gma.here = true; gma.hidden = false; gma.lot = true; gma.leaving = false; gma.x = FRONT_DOOR[0]; gma.y = FRONT_DOOR[1];
    gmaPlan(walkTo([[548, 218]].concat(TO_BENCH)).concat([fn(function(){ gma.lot = false; })], onBench(6)), 'coming back out to her bench');
  }
  // the end of the day: she walks back with the family, past the front door, to her car, and follows the Navigator home
  function gmaHome(){
    convo([['gma', pick(['Bye bye, sweethearts. Grandma loves you.', 'I love you all to pieces. See you tomorrow.', 'God bless, my darlings. See you tomorrow.'])]]);
    gma.lot = true;
    gmaPlan(walkTo(TO_BENCH.slice().reverse().concat([[548, 218], [548, 84], [GMA_DOOR[0], 84], GMA_DOOR])).concat([fn(function(){ gma.hidden = true; gma.task = 'in her Cutlass, waiting on the Navigator'; }),
      // she lets the Navigator pull out first and follows it home
      until(function(){ return car.state !== 'parked'; }, 40), wait(1.5),
      fn(function(){ gma.here = false; gma.lot = false; gma.leaving = false; gma.task = 'home for the night'; MEM.today.gma = 2; save(); boardDirty = true; cutLeave(); })]), 'walking out with the family');
  }

  // anybody coming to see her walks over to the fence, right in front of her bench
  function toBench(a, spot, speed){ var q = snap(BIG, spot[0], spot[1]); return [go(q[0], q[1], {speed: speed || a.speed}), {k: 'straight', x: spot[0], y: spot[1], speed: speed || a.speed}]; }
  function parkBack(a){
    if (a.park === 'nutty'){ var gs = a.speed || 11; return [{k: 'straight', x: NUTTY.gate[0], y: NUTTY.gate[1] - 2, speed: gs}, {k: 'straight', x: NUTTY.gate[0], y: NUTTY.gate[1] + 12, speed: gs}, fn(function(){ a.park = false; })]; }
    return [fn(function(){ a.park = false; })];
  }
  function gmaAt(){ return gma.here && !gma.hidden && !gma.lot && gma.task.indexOf('bench') >= 0; }
  function favFor(id){
    var f = MEM.gma.likes[id] || {}, best = null, bv = 0;
    for (var k in f) if (f[k] > bv){ bv = f[k]; best = +k; }
    return best;
  }
  function snackFor(id){
    // the more she learns what each girl likes, the more often that's what's in the basket
    var b = favFor(id);
    if (b !== null && Math.random() < Math.min(0.75, 0.25 + (MEM.gma.likes[id][b] || 0) * 0.1)) return b;
    return Math.floor(Math.random() * GMA_SNACK.length);
  }
  // "Yoo-hoo!" The girls come out to the bench, she hands out snacks, and everybody visits a while
  function callKids(){
    GMA.lastCall = W.clock;
    var girls = [kids.m, kids.mel].filter(function(k){ return k.here && !k.leaving && (girlFree(k) || k.inWater) && !visiting(k); });
    if (!girls.length) return false;
    var R = {done: false, n: 0};
    convo([['gma', pick(['Yoo-hoo! Em! Mel! Grandma brought snacks!', 'Girls! Come see Grandma. I brought a little something.', 'Who wants a snack from Grandma?'])]]);
    girls.forEach(function(k){
      var back = k.inWater ? swimSteps(k, k.pool === 'dive' ? 'dive' : k.pool === 'zero' ? 'zero' : 'lapS', 0.5).slice(3) : [];
      var i = snackFor(k.id); k.gmaSnack = i;
      kidPlan(k, back.concat(toBench(k, SPOTS_G[k.id], k.speed), [fn(function(){ k.face = 's'; k.task = 'visiting Grandma Sweetheart at her bench'; R.n++; heart(k.x, k.y - 6); }),
        act(null, 16, {face: 's'}), fn(function(){ k.gmaSnack = null; })], towelSteps(k, 5)), 'going to see Grandma Sweetheart');
      convo([[k.id, k.id === 'mel' ? pick(['Grandma!', 'Coming, Grandma!', 'Yay! Grandma snacks!']) : pick(['Coming!', 'Hi, Grandma!', 'Be right there!'])]]);
    });
    gmaPlan([act('sit', 0.1), until(function(){ return R.n >= girls.length || girls.every(function(k){ return !k.here; }); }, 45),
      fn(function(){
        gma.face = 'n';
        var here = girls.filter(function(k){ return k.here && k.task === 'visiting Grandma Sweetheart at her bench'; }); if (!here.length) return;
        var lines = [];
        here.forEach(function(k){
          var i = k.gmaSnack != null ? k.gmaSnack : snackFor(k.id), what = GMA_SNACK[i];
          lines.push(['gma', (MEM.gma.likes[k.id] && MEM.gma.likes[k.id][i] >= 3 ? 'I know what my ' + NAME[k.id] + ' likes. ' : 'Here you go, ' + pick(['sweetheart', 'honey', 'darling']) + '. ') + cap(what) + '.', 0, function(){ heart(k.x, k.y - 8); }]);
          var liked = Math.random() < 0.6 + ((MEM.gma.likes[k.id] || {})[i] || 0) * 0.06;
          MEM.gma.likes[k.id] = MEM.gma.likes[k.id] || {}; MEM.gma.likes[k.id][i] = (MEM.gma.likes[k.id][i] || 0) + (liked ? 1 : 0);
          lines.push([k.id, liked ? pick(['Thank you, Grandma! These are the best.', 'Mmm! You make the best ones.', 'My favorite!']) : pick(['Thank you, Grandma.', 'Thanks, Grandma!'])]);
        });
        // and she wants to hear all about their day. She remembers.
        var who = here[Math.floor(Math.random() * here.length)];
        var news = who.id === 'm' ? 'I kept the volleyball up ' + Math.max(MEM.m.volleyBest || 4, 4) + ' times in a row!' : pick(['Did you know catfish can taste with their whole body?', 'I learned a new song, Grandma!', 'I did my back float all by myself!']);
        lines.push(['gma', pick(['Now tell Grandma all about your day.', 'What have you been up to, my darlings?', 'Tell me everything.'])]);
        lines.push([who.id, news, 0, function(){ MEM.gma.heard = Math.min(99, (MEM.gma.heard || 0) + 1); MEM.gma.news[who.id] = news; save(); boardDirty = true; }]);
        lines.push(['gma', pick(['Well, would you look at that. I am so proud of you.', 'That is wonderful, honey. Grandma is proud of you.', 'You are something special, you know that?'])]);
        convo(lines);
        MEM.gma.snacks += here.length; MEM.today.gmaSnacks = (MEM.today.gmaSnacks || 0) + 1;
        if (Math.random() < 0.6) log('Grandma Sweetheart brought ' + here.map(function(k){ return NAME[k.id]; }).join(' and ') + ' ' + GMA_SNACK[here[0].gmaSnack != null ? here[0].gmaSnack : 0] + ' at her bench.', 'gma');
        save(); boardDirty = true;
        // there's always one for the beagle
        if (!ari.inWater && !ari.hidden && !ari.hopping && Math.random() < 0.7) setTimeout(function(){ ariToGma(); }, 4000);
      }),
      act('sit', 14)].concat(onBench(6, 'on her bench, waving to the girls')), 'handing out snacks to the girls');
    return true;
  }
  function ariToGma(){
    if (ari.inWater || ari.hidden || ari.hopping || ari.task === 'visiting Grandma Sweetheart' || !gmaAt()) return false;
    ari.lastGma = W.clock; GMA.lastAri = W.clock;
    ariPlan(toBench(ari, SPOTS_G.ari, 24).concat([fn(function(){
      ari.face = 'w'; heart(ari.x, ari.y - 4);
      if (MEM.today.treats < TREAT_LIMIT) convo([['gma', pick(['Well, hello, Ari. Grandma has a cookie for you. A dog cookie.', 'There is my good boy. Here you go.', 'Ari, sweetheart. I saved you one.']), 0, function(){ giveTreat(gma); MEM.gma.treats++; }],
        ['ari', pick(['Grandma Sweetheart smells like cookies!', 'Best bench on the whole deck.', '*rests his chin on her knee*'])]]);
      else convo([['gma', "Oh, leva says you've had enough today, honey. How about some pets instead?"], ['ari', '*sighs happily* Pets are good too.']]);
    }), act('happy', 6)]), 'visiting Grandma Sweetheart');
    return true;
  }
  function yenToGma(){
    if (!present('yenny') || yen.inWater || yen.lot || yen.park || (yen.plan && !/towel|sun/.test(yen.task))) return false;
    GMA.lastYen = W.clock;
    yenPlan(toBench(yen, SPOTS_G.yenny, yen.speed).concat([fn(function(){
      yen.face = 'w';
      convo(pick([
        [['yenny', 'Hi, Grandma. How are you feeling today?'], ['gma', "Blessed, honey. Every day I get to watch these girls swim is a good day."]],
        [['gma', 'Yenny, you are doing a wonderful job with those girls.'], ['yenny', 'Thank you, Grandma. That means the world coming from you.']],
        [['yenny', 'Can I get you anything? Water?'], ['gma', "I'm just fine, sweetheart. Stay with me a minute."]],
        [['gma', 'Did you eat today? You take care of everybody but yourself.'], ['yenny', 'I did, I promise. Nutty Dip with the girls.']]
      ]));
    }), act(null, 14, {face: 'w'})], chairSteps(6)), 'visiting with Grandma Sweetheart');
    gmaPlan(onBench(18, 'on her bench, visiting with Yenny'), 'on her bench, visiting with Yenny');
    return true;
  }
  function gmaNews(){
    GMA.lastNews = W.clock;
    var i = MEM.gma.told % GMA_FOLKS.length, f = GMA_FOLKS[i]; MEM.gma.told++;
    var heard = [kids.m, kids.mel].some(visiting);
    convo([['gma', f[1]]].concat(heard ? [[visiting(kids.mel) ? 'mel' : 'm', pick(['Can we go visit them?', 'Tell them we said hi!', 'I miss them!'])], ['gma', 'I sure will, honey. Grandma loves all of you the same. All the way to the moon.']] : []));
    if (Math.random() < 0.5) log('Grandma Sweetheart shared news from her ' + f[0] + (f[0] === 'great grandkids' ? '' : ' grandkids') + '.', 'gma');
    gmaPlan(onBench(12, 'on her bench, reading a card from her ' + (f[0] === 'great grandkids' ? 'great grandkids' : f[0] + ' grandkids')), 'on her bench, reading a card from home');
    save(); boardDirty = true;
  }
  // she calls leva over and asks him a question
  function gmaLeva(){
    GMA.lastLeva = W.clock;
    var learn = MEM.gma.facts < GMA_QA.length, q = GMA_QA[MEM.gma.facts % GMA_QA.length];
    if (!learn) q = pick([['leva, honey, you work so hard. I said a prayer for you this morning.', 'Thank you, Grandma Sweetheart. That means a lot.'], ['Are you staying out of the sun, leva?', 'I am waterproof, mostly. But thank you.'], ['You keep my girls safe. Thank you, leva.', 'Always. They are good swimmers, too.']]);
    convo([['gma', q[0]], ['leva', q[1], 0, function(){ if (learn){ MEM.gma.facts = Math.max(MEM.gma.facts, GMA_QA.indexOf(q) + 1); save(); boardDirty = true; } }], ['gma', learn ? pick(['Well, I learned something new today.', 'Isn\'t that something. Thank you, honey.']) : pick(['Bless you.', 'You are a sweetheart.'])]]);
    if (learn) log('Grandma Sweetheart asked leva: ' + q[0].replace(/^leva, honey, /, '') + ' He told her.', 'gma');
    gmaPlan([fn(function(){ gma.talkWave = 1.6; })].concat(onBench(12, 'on her bench, chatting with leva')), 'on her bench, chatting with leva');
  }
  // a little stretch of the legs down the bike path, past the trees, and back to her bench
  function gmaStroll(){
    GMA.lastWalk = W.clock;
    gmaPlan(walkTo([[395, 408], [330, 408], [270, 408]]).concat([fn(function(){ gma.face = 'n'; }), act(null, 3)], walkTo([[330, 408], [395, 408]]), onBench(10)), 'taking a little walk on the bike path');
  }
  function pickGma(){
    var r = Math.random(), girlsFree = [kids.m, kids.mel].some(function(k){ return k.here && !k.leaving && girlFree(k); });
    if (okOut() && girlsFree && W.clock - GMA.lastCall > (DO ? 60 : 120) && r < 0.5) { if (callKids()) return; }
    if (okOut() && W.clock - GMA.lastYen > 150 && r < 0.62 && yenToGma()) return;
    if (W.clock - GMA.lastAri > 90 && r < 0.72 && ariToGma()) return gmaPlan([until(function(){ return ari.task !== 'visiting Grandma Sweetheart'; }, 20)].concat(onBench(4)), 'on her bench, loving on Ari');
    if (W.clock - GMA.lastNews > 100 && r < 0.8) return gmaNews();
    if (!lv.hidden && !B.rescue && W.clock - GMA.lastLeva > 140 && r < 0.88) return gmaLeva();
    if (okOut() && wxWhy() !== 'snow' && W.clock - GMA.lastWalk > 160 && r < 0.94) return gmaStroll();
    if (W.clock - GMA.lastHum > 60 && Math.random() < 0.4){ GMA.lastHum = W.clock; var h = pick(GMA_HUM); say('gma', pick(['*humming ' + h + '*', '*hums ' + h + ' to herself*'])); return gmaPlan(onBench(14, 'on her bench, humming ' + h), 'on her bench, humming ' + h); }
    gmaPlan(onBench(10 + Math.random() * 10), pick(['on her bench by the bike path', 'on her bench, watching the girls swim', 'on her bench under the tree', 'on her bench, waiting for the kids to come see her']));
  }
  function stepGma(dt, open, why){
    cutStep(dt);
    var girls = kids.m.here || kids.mel.here, storm = why === 'storm' || why === 'tornado';
    if (gma.talkWave > 0) gma.talkWave -= dt;
    // she comes every day the girls are here, once the family has parked
    if (open && girls && !gma.here && !MEM.today.gma && cut.state === 'gone' && car.state === 'parked' && W.clock > GMA.due){ MEM.today.gma = 1; save(); cutCome(); }
    // she went home early (a cold day used to send everybody home) but the girls are back: so is she
    if (open && girls && !gma.here && MEM.today.gma === 2 && !yen.leaving && cut.state === 'gone' && car.state === 'parked' && !gma.plan){ MEM.today.gma = 1; save(); cutCome(); }
    // after a storm she comes back out with everybody
    if (open && girls && !gma.here && cut.state === 'parked' && MEM.today.gma === 1 && /storm/.test(gma.task) && !gma.plan) gmaBackOut();
    if (gma.here && !gma.leaving && !gma.lot && !gma.hidden && (!open || !girls || yen.leaving)){ gma.leaving = true; if (storm && api.isOpen()) gmaInside(); else gmaHome(); }
    if (gma.talking > 0 && gma.here && !gma.lot && !gma.leaving){ gma.talking -= dt; gma.moving = false; }
    else if (gma.plan){ if (runPlan(gma, dt) === 'done' && gma.here && !gma.leaving && !gma.lot) pickGma(); }
    else if (gma.here && !gma.leaving && !gma.lot) pickGma();
    if (gma.act === 'sit') gma.pose = 'sit'; else gma.pose = 'walk';
  }
  // a fresh page while she's visiting: the Cutlass is parked next to the Navigator and she's on her bench
  function gmaAlreadyHere(){
    if (MEM.today.gma === 2) return;
    MEM.today.gma = 1; cut.state = 'parked'; cut.x = GMA_STALL[0]; cut.y = GMA_STALL[1]; cut.face = 's'; cut.path = null;
    gma.here = true; gma.hidden = false; gma.lot = false; gma.leaving = false; gma.x = GMA_SEAT[0]; gma.y = GMA_SEAT[1];
    gmaPlan([fn(function(){ gma.face = 'n'; }), act('sit', 6)], 'on her bench by the bike path');
  }
  function drawCutlass(c){
    if (cut.state === 'gone') return;
    // a gold Cutlass sedan, a classic: long hood, long trunk, chrome bumpers
    var X = Math.round(cut.x * 2), Y = Math.round(cut.y * 2), side = cut.face === 'e' || cut.face === 'w';
    var L = 36, Wd = 20, w = side ? L : Wd, h = side ? Wd : L, x = X - w / 2, y = Y - h / 2, f = cut.face, glass = '#2d3a4a';
    function r(ax, ay, aw, ah, col){ c.fillStyle = col; c.fillRect(x + ax, y + ay, aw, ah); }
    c.fillStyle = 'rgba(12,14,28,.25)'; c.fillRect(x + 3, y + 3, w, h);
    r(-1, -1, w + 2, h + 2, '#3a2c12'); r(0, 0, w, h, '#c9a23e');
    if (!side){
      var s1 = f === 's';
      r(1, 1, 1, h - 2, '#e3c370'); r(w - 2, 1, 1, h - 2, '#a8852c');
      r(3, s1 ? h - 15 : 8, w - 6, 6, glass);          // windshield
      r(3, s1 ? 8 : h - 14, w - 6, 5, glass);          // rear glass
      r(3, s1 ? 13 : 14, w - 6, h - 28, '#b8932f');    // roof
      r(0, s1 ? h - 2 : 0, w, 2, '#e8e8ee'); r(0, s1 ? 0 : h - 2, w, 2, '#e8e8ee');   // chrome bumpers
      r(1, s1 ? h - 4 : 2, 3, 2, '#fff6c8'); r(w - 4, s1 ? h - 4 : 2, 3, 2, '#fff6c8');
      r(1, s1 ? 2 : h - 4, 3, 2, '#d7263b'); r(w - 4, s1 ? 2 : h - 4, 3, 2, '#d7263b');
    } else {
      var e1 = f === 'e';
      r(1, 1, w - 2, 1, '#e3c370'); r(1, h - 2, w - 2, 1, '#a8852c');
      r(e1 ? w - 15 : 9, 3, 6, h - 6, glass);
      r(e1 ? 8 : w - 13, 3, 5, h - 6, glass);
      r(e1 ? 13 : 14, 3, w - 28, h - 6, '#b8932f');
      r(e1 ? w - 2 : 0, 0, 2, h, '#e8e8ee'); r(e1 ? 0 : w - 2, 0, 2, h, '#e8e8ee');
      r(e1 ? w - 4 : 1, 1, 2, 3, '#fff6c8'); r(e1 ? w - 4 : 1, h - 4, 2, 3, '#fff6c8');
    }
  }
  function drawGma(c){
    if (gma.hidden || !gma.here || (walled(gma.x, gma.y) && gma.x < 541)) return;
    var X = gma.x * 2, Y = gma.y * 2, f = Math.floor(gma.t * 4) % 2;
    shadow(c, X, Y, 8);
    // on her bench she faces the pool, so we see her from behind
    if (gma.pose === 'sit'){ spr(c, 'g_sitn', X, Y); if (gma.task.indexOf('handing out snacks') >= 0) basket(c, X + 12, Y - 8); return; }
    if (gma.act === 'wave' || gma.talkWave > 0){ spr(c, 'g_wave', X, Y); return; }
    spr(c, 'g_' + gma.face + (gma.moving || gma.plan && gma.plan[gma.si] && gma.plan[gma.si].k === 'straight' ? f : ''), X, Y);
    if (gma.lot || gma.task.indexOf('walking in') === 0) basket(c, X + (gma.face === 'w' ? -11 : 9), Y - 16);
  }
  // her picnic basket, gingham on top
  function basket(c, x, y){
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = '#3a2c12'; c.fillRect(x - 1, y - 1, 12, 10);
    c.fillStyle = '#b07a3c'; c.fillRect(x, y, 10, 8);
    c.fillStyle = '#8a5a2b'; c.fillRect(x, y + 3, 10, 1); c.fillRect(x, y + 6, 10, 1);
    c.fillStyle = '#d7263b'; c.fillRect(x + 1, y - 1, 8, 2); c.fillStyle = '#ffffff'; c.fillRect(x + 2, y - 1, 2, 1); c.fillRect(x + 6, y - 1, 2, 1);
    c.fillStyle = '#3a2c12'; c.fillRect(x + 2, y - 5, 6, 1); c.fillRect(x + 2, y - 5, 1, 4); c.fillRect(x + 7, y - 5, 1, 4);
  }
  // her bench on the grass by the bike path, facing the pool: the seat goes under her, the backrest in front of her
  function drawPark(ctx){
    var b = BENCH, x = b.x, y = b.y;
    ctx.fillStyle = 'rgba(20,24,40,.2)'; ctx.fillRect(x + 1, y + 1, b.w, 10);
    ctx.fillStyle = '#3a2c12'; ctx.fillRect(x - 1, y - 1, b.w + 2, 7);
    ctx.fillStyle = '#b07a3c'; ctx.fillRect(x, y, b.w, 2); ctx.fillRect(x, y + 3, b.w, 2);       // seat slats
    ctx.fillStyle = '#26262c'; ctx.fillRect(x + 1, y + 5, 1, 4); ctx.fillRect(x + b.w - 2, y + 5, 1, 4);   // iron legs
  }
  function drawBenchBack(c){
    var b = BENCH, x = b.x * 2, y = (b.y + 6) * 2, w = b.w * 2;
    c.fillStyle = '#3a2c12'; c.fillRect(x - 2, y - 2, w + 4, 8);
    c.fillStyle = '#8a5a2b'; c.fillRect(x, y, w, 4);
    c.fillStyle = '#b07a3c'; c.fillRect(x, y, w, 1);
    c.fillStyle = '#26262c'; c.fillRect(x + 2, y - 2, 2, 12); c.fillRect(x + w - 4, y - 2, 2, 12);
  }

  // ================= drawing the cast =================
  function spr(c, name, X, Y, alpha){
    var a = CAST[name]; if (!a) return;
    if (alpha != null){ c.save(); c.globalAlpha = alpha; }
    c.drawImage(castImg, a[0], a[1], a[2], a[3], Math.round(X - a[4]), Math.round(Y - a[5]), a[2], a[3]);
    if (alpha != null) c.restore();
  }
  function shadow(c, X, Y, rx){ c.fillStyle = 'rgba(12,14,28,.2)'; c.beginPath(); c.ellipse(X + 1, Y + 1, rx, rx * 0.3, 0, 0, Math.PI * 2); c.fill(); }
  function ripple(c, X, Y, rx){
    var w = Math.sin(T * 3 + X) * 1.5;
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(X, Y, rx + w, (rx + w) * 0.32, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(X, Y + 1, rx + 6 + w, (rx + 6 + w) * 0.32, 0, 0, Math.PI * 2); c.stroke();
  }
  function drawAri(c){
    if (ari.hidden || walled(ari.x, ari.y)) return;
    var X = ari.x * 2, Y = ari.y * 2 - (ari.lift || 0) * 2, f = Math.floor(ari.t * 5) % 2, side = ari.face === 'w' ? 'w' : 'e';
    if (ari.hopping === 'lift'){ spr(c, 'ari_s0', X, Y); return; }
    if (ari.inWater || ari.hopping === 'swim'){
      if (ari.hopping) { spr(c, 'ari_' + side + '0', X, Y); return; }
      ripple(c, X + (side === 'e' ? 6 : -6), Y, 16); spr(c, 'ari_swim_' + side + (Math.floor(T * 3) % 2), X, Y);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(X + (side === 'e' ? 14 : -18), Y - 2 + (Math.floor(T * 3) % 2), 4, 2); return;
    }
    shadow(c, X, Y, 12);
    if (ari.talking > 0){
      var ta = ari.talkAct || 'happy';
      if (ta === 'sit') spr(c, 'ari_sit_' + side, X, Y);
      else if (ta === 'roll') spr(c, 'ari_happy_' + (Math.floor(T * 8) % 2 ? 'e' : 'w'), X, Y - Math.round(Math.abs(Math.sin(T * 8)) * 3));
      else spr(c, 'ari_happy_' + side, X, Y);
      return;
    }
    if (ari.act === 'shake'){ spr(c, 'ari_' + side + '0', X + (Math.floor(T * 30) % 2 ? 1.5 : -1.5), Y); return; }
    if (ari.act === 'sleep'){ spr(c, 'ari_sleep_' + side, X, Y); return; }
    if (ari.act === 'sit'){ spr(c, 'ari_sit_' + side, X, Y); return; }
    if (ari.act === 'sniff'){ spr(c, 'ari_sniff_' + side, X, Y); return; }
    if (ari.act === 'happy' || (!ari.moving && ari.act)){ spr(c, 'ari_happy_' + side, X, Y); return; }
    if (!ari.moving){ spr(c, 'ari_' + side + '0', X, Y); return; }
    if (ari.face === 'n' || ari.face === 's') spr(c, 'ari_' + ari.face + f, X, Y);
    else spr(c, 'ari_' + side + f, X, Y);
  }
  function drawKid(c, k){
    if (!k.here || k.hidden || walled(k.x, k.y)) return;
    var X = k.x * 2, Y = k.y * 2 - (k.lift || 0) * 2, n = k.id, f = Math.floor(k.t * 4) % 2;
    var g = k.goggles && CAST[n + '_swimg0'] ? 'g' : '';
    if (k.hopping){ spr(c, k.hopping === 'tuck' ? n + '_tuck' + g : n + '_s' + g + f, X, Y); return; }
    if (k.pose === 'float'){ spr(c, n + '_float', X, Y); ripple(c, X, Y + 1, 18); return; }
    if (k.pose === 'handstand'){
      c.fillStyle = '#f4cdb2'; c.fillRect(X - 5, Y - 18, 4, 16); c.fillRect(X + 1, Y - 18, 4, 16);
      c.fillStyle = '#dba887'; c.fillRect(X - 6, Y - 20, 5, 3); c.fillRect(X + 1, Y - 20, 5, 3);
      c.strokeStyle = '#2a1c18'; c.lineWidth = 1; c.strokeRect(X - 5.5, Y - 20.5, 11, 19);
      ripple(c, X, Y, 11); return;
    }
    if (k.inWater){ spr(c, n + '_swim' + g + (Math.floor(T * 2.4 + (n === 'm' ? 0 : 0.5)) % 2), X, Y); ripple(c, X, Y + 1, 13); return; }
    shadow(c, X, Y, 8);
    if (k.pose === 'sit' && !(k.talkWave > 0)){ spr(c, n + '_sit', X, Y); return; }
    if (k.act === 'wave' || k.talkWave > 0){ spr(c, n + '_wave', X, Y); return; }
    spr(c, n + '_' + k.face + (k.moving ? f : ''), X, Y);
  }
  function drawTowels(ctx){
    if (!kids.m.here && !kids.mel.here) return;
    [['m', '#d7263b', '#ffffff'], ['mel', '#8fe0c0', '#ffffff']].forEach(function(t){
      var p = TOWELS[t[0]], x = Math.round(p[0] - 5), y = Math.round(p[1] - 12);
      ctx.fillStyle = 'rgba(20,24,40,.18)'; ctx.fillRect(x + 1, y + 1, 10, 16);
      for (var r = 0; r < 16; r++){ ctx.fillStyle = Math.floor(r / 2) % 2 ? t[2] : t[1]; ctx.fillRect(x, y + r, 10, 1); }
    });
  }
  // your towel, once you make Level 3: on the lounge chair, in your color, with a team stripe if you made the team
  function towelColor(){ var k = GM && GM.towel; for (var i = 0; i < TOWEL_COLORS.length; i++) if (TOWEL_COLORS[i][0] === k) return TOWEL_COLORS[i][2]; return TOWEL_COLORS[0][2]; }
  function hasTowel(){ return !!(GM && levelOf(GM.pts) + 1 >= TOWEL_AT); }
  function paintTowel(c, x, y, color, team){
    c.fillStyle = 'rgba(20,24,40,.18)'; c.fillRect(x + 1, y + 1, 10, 14);
    c.fillStyle = color; c.fillRect(x, y, 10, 14);
    c.fillStyle = '#ffffff'; c.fillRect(x, y + 2, 10, 1); c.fillRect(x, y + 11, 10, 1);
    for (var i = 0; i < 10; i += 2){ c.fillRect(x + i, y, 1, 1); c.fillRect(x + i, y + 13, 1, 1); }
    if (team){ c.fillStyle = '#1b2a4a'; c.fillRect(x + 3, y, 4, 14); c.fillStyle = '#FFD23A'; c.fillRect(x + 4, y, 2, 14); }
  }
  function drawYourTowel(ctx){ if (hasTowel()) paintTowel(ctx, MY_TOWEL[0], MY_TOWEL[1], towelColor(), !!GM.team); }
  function towelTag(){
    // with reduced motion the map is one still frame, so it gets redrawn to show the towel as it is now
    if (reduce && api && api.redraw) api.redraw();
    if (!hasTowel()) return;
    fx = fx.filter(function(f){ return f.k !== 'tag'; });
    fx.push({k: 'tag', x: MY_TOWEL[0] + 5, y: MY_TOWEL[1], t: 0, life: 4, text: 'YOUR TOWEL'});
  }
  function drawLevaExtras(c){
    if (lv.hidden || walled(lv.x, lv.y)) return;
    var X = lv.x * 2, Y = lv.y * 2;
    if (B.thinking){ var s = beat(T); drawHeartPx(c, X, Y - 70, s, 1); }
  }
  function drawCast(c){
    if (!ready) return false;
    var list = [{y: lv.y, d: function(){ lv.drawSelf(); drawLevaExtras(c); }}, {y: ari.y, d: function(){ drawAri(c); }}];
    ['m', 'mel'].forEach(function(id){ var k = kids[id]; list.push({y: k.y + (k.inWater ? -2 : 0), d: function(){ drawKid(c, k); }}); });
    list.push({y: yen.y + (yen.inWater ? -2 : 0), d: function(){ drawYen(c); }});
    list.push({y: gma.y, d: function(){ drawGma(c); }});
    list.push({y: BENCH.y + 6.5, d: function(){ drawBenchBack(c); }});
    drawCar(c);
    drawCutlass(c);
    list.sort(function(a, b){ return a.y - b.y; });
    list.forEach(function(o){ o.d(); });
    drawBall(c);
    fxStep(lastDt, c);
    return true;
  }
  function drawBall(c){
    if (!VB) return;
    var a = VB.a, b = VB.b, X, Y, gY;
    if (VB.ring){ a = VB.ring[VB.i]; b = VB.ring[(VB.i + 1) % 3]; }
    if (VB.ring){
      var u3 = Math.min(1, VB.t / VB.dur);
      X = (a.x + (b.x - a.x) * u3) * 2; Y = (a.y + (b.y - a.y) * u3) * 2 - 40 - Math.sin(u3 * Math.PI) * 28; gY = (a.y + (b.y - a.y) * u3) * 2 + 2;
      if (VB.down){ X = (VB.ring[0].x + VB.ring[1].x + VB.ring[2].x) / 1.5; Y = (VB.ring[0].y + VB.ring[1].y + VB.ring[2].y) / 1.5 - 2; }
    } else if (a === b){
      var u = Math.min(1, VB.t / VB.dur);
      X = a.x * 2 + 1; Y = a.y * 2 - 40 - Math.sin(u * Math.PI) * 30; gY = a.y * 2 + 2;
      if (VB.down){ X = a.x * 2 + 12; Y = a.y * 2 - 2; }
      if (a.talking > 0){ X = a.x * 2 + 7; Y = a.y * 2 - 18; }
    } else {
      var from = VB.from === 0 ? a : b, to = VB.from === 0 ? b : a, u2 = Math.min(1, VB.t / VB.dur);
      X = (from.x + (to.x - from.x) * u2) * 2; Y = (from.y + (to.y - from.y) * u2) * 2 - 38 - Math.sin(u2 * Math.PI) * 26; gY = (from.y + (to.y - from.y) * u2) * 2 + 2;
      if (VB.down){ X = (a.x + b.x); Y = (a.y + b.y) - 2; }
      if (a.talking > 0){ X = a.x * 2 + 7; Y = a.y * 2 - 18; }
    }
    X = Math.round(X); Y = Math.round(Y);
    if (!VB.down && gY){ c.fillStyle = 'rgba(12,14,28,.18)'; c.beginPath(); c.ellipse(X, gY, 4, 1.5, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(X, Y, 4.5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#1b2a4a'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#2f6fd6'; c.fillRect(X - 3, Y - 1, 7, 2);
    c.fillStyle = '#ffd23a'; c.fillRect(X - 1, Y - 4, 2, 3);
  }

  // ================= the weather, as it changes =================
  var lastWhy, lastFlash = 0, heatLine = -999;
  function weatherStep(dt){
    var wx = WXS(); if (!wx) return;
    var why = wx.reason(), kidsHere = kids.m.here || kids.mel.here;
    if (lastWhy === undefined){
      lastWhy = why;
      if (why === 'tornado') log('Tornado warning for Dearborn right now. Everybody is inside.', 'leva');
      else if (why === 'storm') log('Thunder around Dearborn right now. The pool is closed for lightning.', 'leva');
      else if (why === 'snow') log('Snow in Dearborn right now. leva has the shovel out.', 'leva');
      return;
    }
    if (why !== lastWhy){
      var was = lastWhy; lastWhy = why;
      if (why === 'tornado'){
        log('Tornado warning for Dearborn. Everybody went inside.', 'leva');
        convo([['leva', 'Tornado warning. Everybody inside, now.']], true);
        if (!B.rescue) setPlan(B, null);
      } else if (why === 'storm'){
        W.hidLogged = false;
        log('Thunder near Dearborn. leva cleared the pool until 30 minutes after the last rumble.', 'leva');
        convo([['leva', kidsHere || ari.inWater ? 'Thunder. Everybody out of the pool.' : 'Thunder. Pool is closed for lightning.']], true);
        if (!B.rescue) setPlan(B, null);
      } else if (was === 'storm'){
        log('Thirty minutes since the last thunder. The pool is open again.', 'leva');
      } else if (was === 'tornado'){
        log('The tornado warning for Dearborn ended. Everybody came back out.', 'leva');
        if (!B.rescue) setPlan(B, null);
      }
      if (why === 'snow') log('Snow in Dearborn. No swimming today, but the family came anyway. leva is getting the shovel.', 'leva');
      if (why === 'rain'){
        log('Rain in Dearborn. Rain is fine. leva is listening for thunder.', 'leva');
        if (kidsHere) convo([['m', "It's raining!"], ['mel', "We're already wet!"]]);
      }
      if (why === 'cold' && was !== 'snow') log('Too cold to swim. Em and Mel are here anyway, bundled up on their towels and out of the water.', 'leva');
    }
    if (why === 'heat' && kidsHere && W.clock - heatLine > 240 && !B.rescue){ heatLine = W.clock; convo([['leva', 'Hot one. Drink some water, you two.'], ['mel', 'Okay!']]); }
    if (wx.flashAt && wx.flashAt !== lastFlash){ lastFlash = wx.flashAt; ariThunder(); }
  }

  // ================= the loop =================
  var lastDt = 0, boardDirty = true, boardClock = 0;
  function step(dt, t){
    if (!ready) return;
    if (window.PoolWeather && window.PoolWeather.step) window.PoolWeather.step(dt, api.isNight());
    dt *= FAST;
    lastDt = dt; T += dt; W.clock += dt;
    var open = api.isOpen();
    weatherStep(dt);
    chemStep(dt, open);
    drawPark(api.ctx);
    drawTowels(api.ctx);
    drawYenTowel(api.ctx);
    drawYourTowel(api.ctx);
    drawVacTrail(api.ctx);
    drawLeaves(api.ctx);
    splashStep(dt, api.ctx);
    bandStep();
    stepAri(dt);
    stepKids(dt);
    talkStep(dt);
    bubbleStep(dt);
    placeSpots();
    gameStep(dt);
    saveAt -= dt; if (saveAt <= 0){ saveAt = 20; MEM.chem = {ph: W.ph, cl: W.cl, measured: W.measured}; save(); }
    boardClock -= dt; if (boardClock <= 0 || boardDirty){ boardClock = 1; boardDirty = false; renderBoard(); }
  }

  // ================= the board under the map =================
  var board = null;
  function ago(ts){ if (!ts) return ''; var s = (Date.now() - ts) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; return Math.round(s / 86400) + ' d ago'; }
  function clock(ts){ var d = new Date(ts); var h = d.getHours(), m = d.getMinutes(); return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' am' : ' pm'); }
  function gauge(el, v, lo, hi, okLo, okHi){
    if (!el) return;
    var pct = function(x){ return Math.max(0, Math.min(100, (x - lo) / (hi - lo) * 100)); };
    el.style.setProperty('--ok-l', pct(okLo) + '%'); el.style.setProperty('--ok-r', (100 - pct(okHi)) + '%');
    if (v == null){ el.classList.add('none'); return; }
    el.classList.remove('none'); el.style.setProperty('--v', pct(v) + '%');
    el.classList.toggle('off', v < okLo || v > okHi);
  }
  function renderBoard(){
    if (!board) return;
    var m = W.measured;
    board.ph.textContent = m ? fmt(m.ph, 1) : '--';
    board.cl.textContent = m ? fmt(m.cl, 1) : '--';
    gauge(board.phg, m ? m.ph : null, 6.8, 8.2, 7.2, 7.8);
    gauge(board.clg, m ? m.cl : null, 0, 5, 1, 3);
    board.tested.textContent = m ? 'Tested ' + ago(m.at) + ' at ' + POOLS[m.pool].name + '.' : 'Not tested yet. leva will get to it.';
    board.leaves.textContent = String(W.leaves.length);
    board.today.textContent = MEM.today.tests + (MEM.today.tests === 1 ? ' test' : ' tests') + ', ' + MEM.today.leaves + (MEM.today.youLeaves ? ' leaves skimmed by leva and ' + MEM.today.youLeaves + ' netted by you, ' : ' leaves skimmed, ') + MEM.today.ariSwims + (MEM.today.ariSwims === 1 ? ' beagle' : ' beagles') + ' pulled from the pool, ' + MEM.today.treats + ' of ' + TREAT_LIMIT + ' treats for Ari.';
    board.s.leva.textContent = B.talking > 0 && !B.rescue ? 'Talking with ' + (B.talkWith || 'you') : cap(B.task);
    board.s.ari.textContent = cap(ari.task);
    board.s.m.textContent = cap(kids.m.task);
    board.s.mel.textContent = cap(kids.mel.task);
    if (board.s.yenny) board.s.yenny.textContent = cap(yen.here ? yen.task : car.state === 'in' ? 'pulling in with the girls' : car.state === 'parked' && !yen.here && !kids.m.here ? 'inside with the girls' : 'home with the girls');
    if (board.s.gma) board.s.gma.textContent = cap(gma.here ? gma.task : cut.state === 'in' ? 'pulling in in her gold Cutlass' : cut.state === 'parked' ? gma.task : MEM.today.gma === 2 ? 'home for the night. She will be back tomorrow.' : 'on her way. She comes every day the girls swim.');
    if (board.k.gma) board.k.gma.textContent = 'Has handed out ' + MEM.gma.snacks + (MEM.gma.snacks === 1 ? ' snack' : ' snacks') + ' from her bench. ' + (MEM.gma.heard ? 'Heard ' + MEM.gma.heard + (MEM.gma.heard === 1 ? ' story' : ' stories') + ' from the girls. ' : '') + (MEM.gma.facts ? 'Learned ' + MEM.gma.facts + (MEM.gma.facts === 1 ? ' thing' : ' things') + ' from leva. ' : '') + 'Loves every one of her grandkids, near and far.';
    if (board.k.yenny) board.k.yenny.textContent = 'Coached Em ' + MEM.yenny.coached + (MEM.yenny.coached === 1 ? ' time. ' : ' times. ') + 'Knows ' + Math.min(COACH_TIPS.length, MEM.yenny.tips) + ' drills. Has brought ' + MEM.yenny.lunches + (MEM.yenny.lunches === 1 ? ' lunch' : ' lunches') + ' and ' + MEM.yenny.snacks + (MEM.yenny.snacks === 1 ? ' snack.' : ' snacks.') + (MEM.yenny.trioBest ? ' Family volleyball record: ' + MEM.yenny.trioBest + '.' : '');
    board.k.leva.textContent = MEM.leva.watch ? 'Watches ' + SPOT_NAME[MEM.leva.watch] + ' closest. Knows ' + MEM.leva.jokes.length + (MEM.leva.jokes.length === 1 ? ' joke from Em.' : ' jokes from Em.') : (MEM.leva.jokes.length ? 'Knows ' + MEM.leva.jokes.length + (MEM.leva.jokes.length === 1 ? ' joke from Em.' : ' jokes from Em.') : 'Still learning where Ari likes to sneak in.');
    var tricks = ariTricks();
    board.k.ari.textContent = (tricks.length ? 'Knows ' + listWords(tricks) + '. ' : 'Learning tricks from Em and Mel. ') + (MEM.ari.best ? 'Favorite spot: ' + SPOT_NAME[MEM.ari.best] + '.' : 'Still picking a favorite spot.');
    board.k.m.textContent = 'Volleyball record: ' + MEM.m.volleyBest + ' in a row.' + (MEM.m.rallyBest ? ' Pepper with Mel: ' + MEM.m.rallyBest + '.' : '') + ' ' + skillLine('m');
    var melQ = MEM.mel.facts + Math.max(0, MEM.mel.fish - 2);
    board.k.mel.textContent = 'Knows ' + MEM.mel.fish + ' catfish facts.' + (melQ ? ' Has asked leva ' + melQ + (melQ === 1 ? ' question.' : ' questions.') : '') + (MEM.m.rallyBest ? ' Pepper with Em: ' + MEM.m.rallyBest + '.' : '') + ' ' + skillLine('mel');
    var items = MEM.log.slice(-7).reverse();
    var sig = items.map(function(i){ return i.t; }).join(',');
    if (sig !== board.sig){
      board.sig = sig; board.log.textContent = '';
      if (!items.length){ var li = document.createElement('li'); li.className = 'empty'; li.textContent = 'Nothing yet today. Give it a minute.'; board.log.appendChild(li); }
      items.forEach(function(i){
        var li = document.createElement('li'), tm = document.createElement('time');
        li.className = 'w-' + i.who; tm.textContent = clock(i.t);
        li.appendChild(tm); li.appendChild(document.createTextNode(i.text)); board.log.appendChild(li);
      });
    }
  }
  function ariTricks(){ var t = []; if (MEM.ari.sit >= 1) t.push('sit, from Mel'); if (MEM.ari.paw >= 1) t.push('shake, from Em'); if (MEM.ari.roll >= 1) t.push('roll over, from a visitor'); return t; }
  function listWords(a){ return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function skillLine(id){
    var s = MEM[id], got = [], work = [];
    Object.keys(SKILL).forEach(function(k){ (s[k] >= 1 ? got : work).push(SKILL[k].verb.replace('the ', '')); });
    return (got.length ? 'Can do ' + got.join(', ') + '.' : '') + (work.length ? ' Working on ' + work.join(', ') + '.' : ' Knows every trick on the deck.');
  }
  function cap(s){ s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function spoke(who, text){ if (window.PoolLifeSpoke) window.PoolLifeSpoke(who, text); }

  // ================= the game =================
  // Visitors play along. Spot Ari when he sneaks into the pool before leva does, net the floating leaves, and knock
  // out leva's daily work order. Points move you up the swim levels, and Level 10 opens the Swim Team tryout. Points,
  // badges, your level and your towel save in this browser with the rest of the deck. Nothing here
  // gives points for chatting with Em and Mel. Their badges come from watching what they do on the deck.
  var GAME_ART = {"pal":{"k":"#0A0A0A","w":"#FFFFFF","p":"#FF2E88","q":"#FF96C8","c":"#16B8D0","d":"#9FE7F2","b":"#2f6fd6","e":"#9cc3ff","g":"#3fa34d","h":"#a7d957","y":"#FFD23A","o":"#F28C28","r":"#b4501f","s":"#e8a86a","n":"#6b4424","a":"#8f96a3","l":"#d9dbe3","v":"#8C6BFF","m":"#1b2a4a","R":"#d7263b","u":"#5d6675"},"icons":{"glass":["..kkkk....",".kddddk...","kdwddddk..","kdwddddk..","kddddddk..","kddddddk..",".kddddkk..","..kkkkkoo.",".......ooo","........oo"],"bolt":[".....yyyy.","....yyyy..","...yyyy...","..yyyy....",".yyyyyyyy.","....yyyy..","...yyyy...","..yyy.....",".yy.......",".y........"],"paw":["..rr..rr..","..rr..rr..","rr......rr","rr......rr","...rrrr...","..rrrrrr..",".rrrrrrrr.",".rrrrrrrr.","..rr..rr..",".........."],"leaf":[".......ggg",".....ggggg","...gggghgg","..ggghgggg",".gghggggg.",".ghggggg..","ghgggg....","hggg......","h.........","h........."],"net":["aaaaaaaaaa","algllhllga","allhllglla","alllgllhla","aaaaaaaaaa","....aa....","....aa....","....aa....","....aa....","....aa...."],"bone":["..........","..........","ss......ss","sss....sss",".ssssssss.",".ssssssss.","sss....sss","ss......ss","..........",".........."],"roll":["...pppp...",".pppppppp.",".pp....ppp","pp.....ppp","pp......p.","pp........","pp......pp",".pp....pp.",".pppppppp.","...pppp..."],"splash":["....c.....","..c.c..c..","...ccc.c..","c..ccc....",".c.cdc.c..","..cdddc...",".cddddddc.","cddddddddc","dddddddddd",".........."],"ball":["...wwww...",".wwbbwwww.",".wbbwwyyw.","wwbwwwyyyw","wbbwwwwyww","wwwwbbwwww","wyywbbbwww",".wyywwbbw.",".wwwwwwww.","...wwww..."],"note":["......pppp","....pppppp","....pp..pp","....pp..pp","....pp..pp","....pp..pp","..pppp..pp",".ppppp.ppp",".pppp.pppp","..pp..ppp."],"catfish":["..........","...uuuu...",".uuuuuuu.u","uwuuuuuuuu","uuuuuuuuuu",".uauuuuu.u","n..aaaa...",".n........","n.........",".........."],"drop":["....b.....","....b.....","...bbb....","...bbb....","..bbbbb...","..bebbb...",".bbebbbb..",".bbbbbbb..","..bbbbb...","...bbb...."],"talk":["..........",".pppppppp.","pppppppppp","ppwppwppwp","pppppppppp",".pppppppp.","..pp......","..p.......","..........",".........."],"key":["..yyy.....",".yy.yy....",".yy.yy....","..yyy.....","...y......","...y......","...yyy....","...y......","...yy.....","...y......"],"invader":["..........","..vvvvvv..","..vvvvvv..","vvvvvvvvvv","vvvvvvvvvv","vv..vv..vv","vv..vv..vv","..vv..vv..","..vv..vv..",".........."],"star":["....yy....","....yy....","...yyyy...","yyyyyyyyyy",".yyyyyyyy.","..yyyyyy..","..yyyyyy..",".yyy..yyy.",".yy....yy.",".........."],"rain":["..........","...llll...",".llllllll.","llllllllll","llllllllll",".llllllll.","..........",".b..b..b..","b..b..b...",".........."],"snow":["....e.....",".e..e..e..","..e.e.e...","...eee....","eeeeeeeee.","...eee....","..e.e.e...",".e..e..e..","....e.....",".........."],"storm":["...aaaa...",".aaaaaaaa.","aaaaaaaaaa",".aaaaaaaa.","....yy....","...yy.....","..yyyy....","....yy....","...yy.....","...y......"],"sun":["y...y...y.",".y..y..y..","...ooo....","..ooyoo...","yyoyyyoyy.","..ooyoo...","...ooo....",".y..y..y..","y...y...y.",".........."],"wind":["..........","eeeeee....","......e...","eeeeeee...","..........","eeeeeeeee.",".........e","eeeee...e.",".....eee..",".........."],"moon":["...yyyy...","..yyy.....",".yyy......",".yy......w",".yy.......",".yyy......","..yyy.....","...yyyy...","..........","....w....."],"rise":["....y.....",".y..y..y..","..y...y...","...ooo....","..ooooo...",".ooooooo..","bbbbbbbbbb","eeeeeeeeee","bbbbbbbbbb",".........."],"clip":["...nnnn...",".nnaaaann.",".nwwwwwwn.",".nwmmmmwn.",".nwwwwwwn.",".nwmmmmwn.",".nwwwwwwn.",".nwmmmwwn.",".nwwwwwwn.",".nnnnnnnn."],"flame":["....o.....","...oo.....","...ooo..o.","..oooo.oo.",".ooyoooooo",".oyyyoooo.",".oyyyyooo.",".ooyyyooo.","..oooooo..","...oooo..."],"cup":["yyyyyyyyyy","y.yyyyyy.y","y.yyyyyy.y",".yyyyyyyy.","..yyyyyy..","...yyyy...","....yy....","....yy....","..yyyyyy..","..nnnnnn.."],"tadpole":["..........","...mmm....","..mmmmm...","..mwmmm...","..mmmmm...","...mmmm...","....mmm...",".....mm...","......mm..",".......m.."],"minnow":["..........","..........","...aaaa..a",".aaaaaaaaa","awaaaaaaa.",".aaaaaaaaa","...aaaa..a","..........","..........",".........."],"bluegill":["..........","...bbbb..b",".bbbbbbbbb","bwbbbbbbb.","bbooooobb.",".bbooobbbb","...bbbb..b","..........","..........",".........."],"ring":["...RwwR...",".RRRwwRRR.",".RR....RR.","ww......ww","ww......ww",".RR....RR.",".RRRwwRRR.","...RwwR...","..........",".........."],"cap1":["...dddd...",".ddwddddd.",".dddddddd.","dddddkdddd","ddddkkdddd","dddddkdddd","dddddkdddd","ddddkkkddd","dddddddddd",".........."],"cap2":["...yyyy...",".yywyyyyy.",".yyyyyyyy.","yyyykkkyyy","yyyyyykyyy","yyyykkkyyy","yyyykyyyyy","yyyykkkyyy","yyyyyyyyyy",".........."],"cap3":["...oooo...",".oowooooo.",".oooooooo.","ooookkkooo","ooooookooo","oooookkooo","ooooookooo","ooookkkooo","oooooooooo",".........."],"cap4":["...RRRR...",".RRqRRRRR.",".RRRRRRRR.","RRRRwRwRRR","RRRRwRwRRR","RRRRwwwRRR","RRRRRRwRRR","RRRRRRwRRR","RRRRRRRRRR",".........."],"cap5":["...pppp...",".ppqppppp.",".pppppppp.","ppppwwwppp","ppppwppppp","ppppwwwppp","ppppppwppp","ppppwwwppp","pppppppppp",".........."],"cap6":["...vvvv...",".vvevvvvv.",".vvvvvvvv.","vvvvwwwvvv","vvvvwvvvvv","vvvvwwwvvv","vvvvwvwvvv","vvvvwwwvvv","vvvvvvvvvv",".........."],"cap7":["...bbbb...",".bbebbbbb.",".bbbbbbbb.","bbbbwwwbbb","bbbbbbwbbb","bbbbbbwbbb","bbbbbwbbbb","bbbbbwbbbb","bbbbbbbbbb",".........."],"cap8":["...gggg...",".gghggggg.",".gggggggg.","ggggwwwggg","ggggwgwggg","ggggwwwggg","ggggwgwggg","ggggwwwggg","gggggggggg",".........."],"cap9":["...mmmm...",".mmummmmm.",".mmmmmmmm.","mmmmwwwmmm","mmmmwmwmmm","mmmmwwwmmm","mmmmmmwmmm","mmmmwwwmmm","mmmmmmmmmm",".........."],"cap10":["...kkkk...",".kkukkkkk.",".kkkkkkkk.","kkkykyyykk","kkyykykykk","kkkykykykk","kkkykykykk","kkkykyyykk","kkkkkkkkkk",".........."],"team":["...ymmy...",".yywmmyyy.",".yyymmyyy.","yyyymmyyyy","yyyymmyyyy","yyyymmyyyy","yyyymmyyyy","yyyymmyyyy","yyyymmyyyy",".........."],"roof":["RR........","RR........",".......rr.",".....rrrr.","...rrrrrr.",".rrrrrrrr.","..llllll..","..llnnll..","..llnnll..",".........."],"rally":["..RRRRRR..",".RRRRRRRR.","RRRRRRRRRR","RRRwRwwwRR","RRwwRwRwRR","RRRwRwRwRR","RRRwRwRwRR","RRRwRwwwRR",".RRRRRRRR.","..RRRRRR.."],"towel":["..........","bbbbbbbbbb","wwwwwwwwww","bbbbbbbbbb","wwwwwwwwww","bbbbbbbbbb","wwwwwwwwww","bbbbbbbbbb","l.l.l.l.l.",".........."]}};
  var BADGES = [
    {id: 'spotter', name: 'Beagle Spotter', desc: 'Spot Ari in the pool before leva does.', pts: 25, icon: 'glass'},
    {id: 'eagle', name: 'Eagle Eye', desc: 'Spot Ari within 2 seconds of him jumping in.', pts: 40, icon: 'bolt'},
    {id: 'ten', name: 'Ten Beagles', desc: 'Spot Ari 10 times.', pts: 60, icon: 'paw'},
    {id: 'leaf', name: 'First Leaf', desc: 'Tap a floating leaf to net it.', pts: 10, icon: 'leaf'},
    {id: 'leaves', name: 'Leaf Machine', desc: 'Net 100 leaves.', pts: 75, icon: 'net'},
    {id: 'treat', name: 'Snack Bar', desc: 'Give Ari a treat in the chat.', pts: 10, icon: 'bone'},
    {id: 'roll', name: 'Trick Trainer', desc: 'Teach Ari to roll over.', pts: 50, icon: 'roll'},
    {id: 'cannon', name: 'Front Row', desc: "Catch one of Em's cannonballs.", pts: 15, icon: 'splash'},
    {id: 'record', name: 'Record Witness', desc: 'Be there when a volleyball record falls.', pts: 40, icon: 'ball'},
    {id: 'howl', name: 'Sing-Along', desc: 'Hear Ari howl along with Mel.', pts: 25, icon: 'note'},
    {id: 'cards', name: 'Catfish Cards', desc: 'Hear all 10 catfish facts on the deck as Mel learns them from leva.', pts: 100, icon: 'catfish'},
    {id: 'test', name: 'Water Tester', desc: 'Ask leva to test the water.', pts: 10, icon: 'drop'},
    {id: 'connect', name: 'Local History', desc: 'Ask leva how levagood got its name.', pts: 15, icon: 'talk'},
    {id: 'explorer', name: 'Explorer', desc: 'Open every pink building on the map.', pts: 40, icon: 'key'},
    {id: 'gamer', name: 'Guard Shack Gamer', desc: 'Score 15 in Invaders.', pts: 25, icon: 'invader'},
    {id: 'clear', name: 'All Clear', desc: 'Clear every invader.', pts: 75, icon: 'star'},
    {id: 'roofball', name: 'Roof Ball', desc: 'Win a game of roof ball off the bathhouse roof.', pts: 40, icon: 'roof'},
    {id: 'rally', name: 'Long Rally', desc: 'Keep a roof ball rally going for 10 hits.', pts: 25, icon: 'rally'},
    {id: 'rain', name: 'Rain Day', desc: "Stop by while it's raining in Dearborn.", pts: 20, icon: 'rain'},
    {id: 'snow', name: 'Snow Day', desc: "Stop by while it's snowing in Dearborn.", pts: 30, icon: 'snow'},
    {id: 'storm', name: 'Storm Watch', desc: 'Stop by while thunder has the pool closed.', pts: 30, icon: 'storm'},
    {id: 'heat', name: 'Hot One', desc: 'Stop by on a hot day in Dearborn.', pts: 20, icon: 'sun'},
    {id: 'wind', name: 'Blown In', desc: 'Stop by on a windy day. More leaves, more points.', pts: 20, icon: 'wind'},
    {id: 'night', name: 'Night Owl', desc: 'Stop by after the pool closes for the night.', pts: 15, icon: 'moon'},
    {id: 'early', name: 'Early Bird', desc: 'Stop by before the pool opens in the morning.', pts: 15, icon: 'rise'},
    {id: 'order', name: 'Clocked In', desc: "Finish leva's daily work order.", pts: 20, icon: 'clip'},
    {id: 'streak3', name: 'Three-Day Shift', desc: 'Finish work orders 3 days in a row.', pts: 50, icon: 'flame'},
    {id: 'streak7', name: 'Full Week', desc: 'Finish work orders 7 days in a row.', pts: 100, icon: 'cup'},
    {id: 'team', name: 'Swim Team', desc: 'Reach Level 10 and pass the Swim Team tryout.', pts: 100, icon: 'team'}
  ];
  // badges you earn walking the park in 3D: the same list the park uses (pool/leva-card.js)
  if (window.LevaCard){ window.LevaCard.PARK_BADGES.forEach(function(b){ BADGES.push(b); }); for (var pk in window.LevaCard.ICONS) if (!GAME_ART.icons[pk]) GAME_ART.icons[pk] = window.LevaCard.ICONS[pk]; }
  var BADGE = {}; BADGES.forEach(function(b){ BADGE[b.id] = b; });
  // Swim levels. Your points move you up one swim skill at a time, and each level has its own numbered cap.
  var LEVELS = [['Bubbles', 0], ['Floater', 50], ['Glider', 125], ['Kicker', 250], ['Freestyle', 400], ['Side Breather', 600], ['Backstroke', 850], ['Breaststroke', 1150], ['Deep Water', 1500], ['Butterfly', 2000]];
  var TOP = LEVELS.length, TOWEL_AT = 3, COLOR_AT = 5;
  // leva coaches you up each level
  var COACH = [null, 'Floater. Lie back and let the water hold you up.', 'Glider. Push off the wall and stay long.', 'Kicker. Small kicks, from the hips.',
    'Freestyle. Long arms, steady kick.', "Side Breather. Turn your head. Don't lift it.", "Backstroke. Watch for the flags so you don't bonk the wall.",
    'Breaststroke. Pull, breathe, kick, glide.', "Deep Water. You're cleared for the diving well.", "Butterfly. That's the hard one."];
  // Level 10 opens the Swim Team tryout: three jobs that count from the day it opens
  var TRYOUT = {
    sprint: {text: 'Sprint: spot Ari within 5 seconds of him jumping in.', need: 1, say: 'spot Ari within 5 seconds of him jumping in'},
    distance: {text: 'Distance: net 25 leaves off the water.', need: 25, say: 'net 25 leaves off the water'},
    relay: {text: "Teamwork: finish a whole day's work order.", need: 1, say: "finish a whole day's work order"}
  };
  var TRY_IDS = ['sprint', 'distance', 'relay'], TRY_PTS = 25;
  // your towel: a pool towel at Level 3, the color you pick at Level 5, and a team stripe when you make the team.
  // It goes on the south lounge chair closest to the lap pool, where nobody walks.
  var TOWEL_COLORS = [['blue', 'Blue', '#2f6fd6'], ['pink', 'Pink', '#FF2E88'], ['orange', 'Orange', '#F28C28'], ['yellow', 'Yellow', '#FFD23A'], ['green', 'Green', '#3fa34d'], ['teal', 'Teal', '#16B8D0'], ['purple', 'Purple', '#8C6BFF'], ['navy', 'Navy', '#1b2a4a']];
  var MY_TOWEL = [224, 345];
  // Em and Mel cheer you on. Scripted lines only, and never any points for it.
  var CHEERS = {
    up: {m: ['Level {n}! Nice!', 'Whoa, {name}! Go you!', 'Yes! {name}!', 'Level {n}! Look at you go!'], mel: ['Level {n}! I knew it.', '{name}! Ari, did you see that?', 'Level {n}! That is so cool.', 'Go, go, go! {name}!']},
    top: {m: ['Level 10! Butterfly is the hardest one!'], mel: ['Butterfly! Ari, did you see that?']},
    team: {m: ['You made the Swim Team! Yes!'], mel: ['Swim Team! I knew it!']},
    late: {m: ['You hit Level {n} while we were gone! Nice!', 'Whoa, {name} already? Go you!'], mel: ['{name}! You leveled up while we were gone.', 'Level {n} while we were gone? So cool.']},
    lateTeam: {m: ['You made the Swim Team while we were gone? Yes!'], mel: ['Swim Team! I knew it!']}
  };
  // leva's work order: one job from each group, the same for everybody that day
  var JOBS = {
    spot: {g: 'a', text: 'Spot Ari in the pool before leva does.', need: 1, say: 'spot Ari in the pool before I do'},
    leaves: {g: 'a', text: 'Net 5 leaves off the water.', need: 5, say: 'net 5 leaves off the water'},
    test: {g: 'b', text: 'Ask leva to test the water.', need: 1, say: 'ask me to test the water'},
    weather: {g: 'b', text: 'Ask leva how the weather is in Dearborn.', need: 1, say: 'ask me how the weather is in Dearborn'},
    connect: {g: 'b', text: 'Ask leva how levagood got its name.', need: 1, say: 'ask me how levagood got its name'},
    pump: {g: 'b', text: 'Take the pump room tour on the map.', need: 1, say: 'take the pump room tour on the map'},
    treat: {g: 'c', text: 'Give Ari a treat in the chat.', need: 1, say: 'give Ari a treat in the chat'},
    trick: {g: 'c', text: 'Ask Ari to sit, shake or roll over.', need: 1, say: 'ask Ari to sit, shake or roll over'},
    cannonball: {g: 'c', text: "Catch one of Em's cannonballs.", need: 1, say: "catch one of Em's cannonballs", kids: true},
    sing: {g: 'c', text: 'Hear Mel sing on her towel.', need: 1, say: 'hear Mel sing on her towel', kids: true},
    pepper: {g: 'c', text: 'Watch Em and Mel play pepper.', need: 1, say: 'watch Em and Mel play pepper', kids: true},
    explore: {g: 'c', text: 'Open 2 buildings on the map.', need: 2, say: 'open 2 buildings on the map'},
    invaders: {g: 'c', text: 'Play a game of Invaders in the guard shack.', need: 1, say: 'play a game of Invaders in the guard shack'},
    roofball: {g: 'c', text: 'Play a game of roof ball off the bathhouse roof.', need: 1, say: 'play a game of roof ball off the bathhouse roof'}
  };
  var ROOMS = ['pump', 'nutty', 'firstaid', 'pit', 'entrance', 'arcade'];
  var ORDER_BONUS = 50, JOB_PTS = 15;
  var GM = null, gameDirty = true, gameClock = 0, watchClock = 0, thankedAt = -99, gameUI = null, flushT = null;
  function flushSoon(){ if (flushT) return; flushT = setTimeout(function(){ flushT = null; if (gameDirty){ gameDirty = false; renderGame(); } }, 60); }
  var TIME_TEST = /[?&](time|open)=/.test(location.search);
  function levelOf(p){ var i = 0; for (var k = 0; k < LEVELS.length; k++) if (p >= LEVELS[k][1]) i = k; return i; }
  // where you stand: your level number, or one past the top once you make the team
  function standing(){ return GM.team ? TOP + 1 : levelOf(GM.pts) + 1; }
  function yesterday(){ var d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function seeded(str){
    var h = 2166136261; for (var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function(){ h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function chatLocked(){ try { return sessionStorage.getItem('lchat-locked') === '1'; } catch (e) { return false; } }
  function newOrder(){
    var why = wxWhy(), rough = why === 'storm' || why === 'snow' || why === 'cold' || why === 'tornado', kidsOk = api.isOpen() && !rough;
    var rnd = seeded('work order ' + today());
    // (no pepper on a band night: the band has their spot)
    function ok(id){ if (id === 'spot') return !rough; if (id === 'pepper' && bandNight()) return false; if (JOBS[id].kids) return kidsOk; if (id === 'treat') return MEM.today.treats < TREAT_LIMIT - 1; return true; }
    var ids = ['a', 'b', 'c'].map(function(g){
      var list = Object.keys(JOBS).filter(function(id){ return JOBS[id].g === g && ok(id); });
      return list[Math.floor(rnd() * list.length)];
    });
    GM.order = {day: today(), jobs: ids.map(function(id){ return {id: id, n: 0}; }), done: false, rooms: {}, told: false};
    gameDirty = true;
  }
  function orderReady(){ return !!(GM.order && GM.order.day === today()); }
  function orderNow(){ if (!orderReady()) newOrder(); return GM.order; }
  // the most a day can pay for each kind of thing: watching the deck, asking leva, and playing games
  var DAY_CAP = {watch: 60, ask: 30, play: 60}, ROOF_PTS = {played: 10, won: 30};
  function capped(kind, pts){
    var d = GM.daily; if (d.day !== today()) GM.daily = d = {day: today(), watch: 0, ask: 0, play: 0};
    var had = +d[kind] || 0, give = Math.max(0, Math.min(pts, DAY_CAP[kind] - had)); d[kind] = had + give; return give;
  }
  // points: in the total, floating over the map where you earned them, and a new swim level when you cross the line
  function award(pts, at){
    if (!GM || !pts) return;
    GM.pts += pts;
    if (at) fx.push({k: 'pts', x: at[0], y: at[1], t: 0, life: 1.4, text: '+' + pts});
    var now = levelOf(GM.pts);
    if (GM.lvl == null) GM.lvl = now; else if (now > GM.lvl){ var was = GM.lvl; GM.lvl = now; levelUp(was, now); }
    gameDirty = true; save(); flushSoon();
  }
  function badge(id){
    if (!GM || GM.badges[id] || !BADGE[id]) return;
    var b = BADGE[id]; GM.badges[id] = Date.now(); GM.fresh = id;
    toast('Badge', b.name, b.pts, b.icon);
    award(b.pts);
  }
  // The park keeps its own ledger of what you earned there. This adds whatever is new to the card: the points, and any badges.
  // The points for a park badge are already in the park's total, so a badge that comes over is marked earned without paying twice.
  function parkMerge(quiet){
    if (!GM || !window.LevaCard) return;
    var L = window.LevaCard.ledger(); if (!L) return;
    if (!GM.park || typeof GM.park !== 'object') GM.park = {pts: 0};
    var seen = +GM.park.pts || 0, delta = L.pts - seen, got = [];
    if (delta < 0){ GM.park.pts = L.pts; delta = 0; }   // the park was cleared: start counting from where it is now
    for (var id in L.badges){ if (BADGE[id] && !GM.badges[id]){ GM.badges[id] = +L.badges[id] || Date.now(); GM.fresh = id; got.push(BADGE[id]); } }
    if (L.roofToday && orderReady()) workJob('roofball');   // a game played in the park today counts on leva's work order
    if (!delta && !got.length) return;
    GM.park.pts = L.pts;
    if (!quiet){
      if (delta) toast('From the park', delta + (delta === 1 ? ' point' : ' points') + ' from the 3D park', delta, 'tree');
      got.slice(0, 3).forEach(function(b){ toast('Park badge', b.name, 0, b.icon); });
    }
    if (delta) award(delta); else { gameDirty = true; save(); flushSoon(); }
  }
  // a new swim level: its cap, a word from leva, a cheer from the girls if they're here, and whatever it unlocks
  function levelUp(was, now){
    var n = now + 1, more = [];
    toast('Level ' + n, LEVELS[now][0], 0, 'cap' + n);
    if (was + 1 < TOWEL_AT && n >= TOWEL_AT){ toast('Unlocked', 'Your towel on the deck', 0, 'towel'); more.push(['leva', 'I put a towel out for you. South deck, on the chair by the lap pool.', 0, null, true]); towelTag(); }
    if (was + 1 < COLOR_AT && n >= COLOR_AT){ toast('Unlocked', 'Pick your towel color', 0, 'towel'); more.push(['leva', 'Pick a color for your towel on your crew card.', 0, null, true]); }
    if (n >= TOP && openTryout()) more.push(['leva', 'The Swim Team tryout is open. Three jobs on your crew card.', 0, null, true]);
    var cheers = cheer(n >= TOP ? 'top' : 'up', n);
    if (cheers.length) GM.cheered = Math.max(GM.cheered || 0, n);
    convo([['leva', COACH[now]]].concat(cheers, more));
  }
  function cheer(kind, n){
    if (chatLocked()) return [];
    var who = ['m', 'mel'].filter(function(id){ var k = kids[id]; return k.here && !k.hidden && !k.leaving && !walled(k.x, k.y); });
    if ((kind === 'up' || kind === 'late') && who.length > 1) who = [pick(who)];
    return who.map(function(id){ return [id, pick(CHEERS[kind][id]).replace('{n}', n).replace('{name}', LEVELS[Math.min(TOP, n) - 1][0])]; });
  }
  function openTryout(){
    if (GM.tryout || GM.team) return false;
    GM.tryout = {at: Date.now(), n: {sprint: 0, distance: 0, relay: 0}};
    toast('Unlocked', 'Swim Team tryout', 0, 'team'); gameDirty = true; save();
    return true;
  }
  // a tryout job only counts once the tryout is open
  function tryJob(id, n){
    var t = GM && GM.tryout; if (!t || GM.team) return;
    var need = TRYOUT[id].need; if (t.n[id] >= need) return;
    t.n[id] = Math.min(need, t.n[id] + (n || 1)); gameDirty = true;
    if (t.n[id] >= need){ toast('Tryout', TRYOUT[id].text.split(':')[0], TRY_PTS, 'team'); award(TRY_PTS); }
    if (TRY_IDS.every(function(k){ return t.n[k] >= TRYOUT[k].need; })) makeTeam();
    save(); flushSoon();
  }
  function makeTeam(){
    if (GM.team) return;
    GM.team = Date.now(); gameDirty = true;
    toast('Swim Team', 'You made the team!', 0, 'team');
    badge('team');
    var cheers = cheer('team', TOP);
    if (cheers.length) GM.cheered = TOP + 1;
    convo([['leva', "You made the Swim Team. Your towel's got a team stripe now.", 0, null, true]].concat(cheers));
    if (!lv.hidden) heart(lv.x, lv.y);
    towelTag();
  }
  function workJob(id, n){
    if (!GM) return;
    var o = orderNow();
    o.jobs.forEach(function(j){
      var need = JOBS[j.id].need; if (j.id !== id || j.n >= need) return;
      j.n = Math.min(need, j.n + (n || 1)); gameDirty = true;
      if (j.n >= need){ toast('Work order', JOBS[j.id].text.replace(/\.$/, ''), JOB_PTS, 'clip'); award(JOB_PTS); }
    });
    if (!o.done && o.jobs.every(function(j){ return j.n >= JOBS[j.id].need; })){
      o.done = true;
      var s = GM.streak; s.n = s.last === yesterday() ? s.n + 1 : s.last === today() ? s.n : 1; s.last = today(); s.best = Math.max(s.best, s.n);
      toast('Work order done', s.n > 1 ? s.n + ' days in a row' : "That's the whole list", ORDER_BONUS, 'clip');
      tryJob('relay');
      award(ORDER_BONUS);
      badge('order'); if (s.n >= 3) badge('streak3'); if (s.n >= 7) badge('streak7');
      if (!B.rescue) convo([['leva', pick(['Work order done. Thanks for the help.', "That's the whole list. Nice work.", 'All done. I could get used to this.'])]]);
    }
    save(); flushSoon();
  }
  // tap Ari while he's paddling around, and leva hears about it
  function spotAri(){
    if (!GM || !ari.inWater || ari.hopping) return false;
    if (ari.spotted) return true;
    ari.spotted = true;
    var secs = W.clock - ari.enterClock, at = [ari.x + 16, ari.y - 4];
    if (ari.noticed){ award(5, at); return true; }
    GM.n.spots++;
    if (secs < 5) tryJob('sprint');
    award(20 + (secs < 2 ? 30 : secs < 5 ? 15 : 0), at);
    ari.noticed = true; ari.noticeT = 0; ari.byVisitor = true;
    var r = pickRescue(ari.spot); B.rescue = r;
    levaPlan(planRescue(), 'getting Ari out of the pool');
    convo([['leva', pick(['Thanks. I see him.', 'Good eye. On my way.', 'Got it. Thanks for the heads up.'])]].concat(r.call), true);
    badge('spotter'); if (secs < 2) badge('eagle'); if (GM.n.spots >= 10) badge('ten');
    workJob('spot');
    return true;
  }
  // tap a floating leaf and the net takes it, and whatever's floating right next to it
  function netAt(x, y, radius){
    if (!GM) return 0;
    var hit = null, bd = radius;
    W.leaves.forEach(function(l){ var d = Math.hypot(l.x - x, l.y - y); if (d < bd){ bd = d; hit = l; } });
    if (!hit) return 0;
    var n = 0;
    W.leaves = W.leaves.filter(function(l){ var h = l === hit || (l.pool === hit.pool && Math.hypot(l.x - hit.x, l.y - hit.y) < 9); if (h) n++; return !h; });
    GM.n.leaves += n; MEM.today.youLeaves = (MEM.today.youLeaves || 0) + n; boardDirty = true;
    fx.push({k: 'scoop', x: hit.x, y: hit.y, t: 0, life: 0.5});
    tryJob('distance', n);
    award(2 * n, [hit.x, hit.y - 4]);
    badge('leaf'); if (GM.n.leaves >= 100) badge('leaves');
    workJob('leaves', n);
    if (!lv.hidden && !B.rescue && Math.random() < 0.3 && W.clock - thankedAt > 40){ thankedAt = W.clock; say('leva', pick(['Thanks for the help.', 'Nice scoop.', 'You want a job?', 'Beat me to it.'])); }
    return n;
  }
  // things you watch happen on the deck
  function witness(kind){
    if (!GM) return;
    if (kind === 'cannonball'){ workJob('cannonball'); badge('cannon'); award(capped('watch', 3)); }
    else if (kind === 'sing'){ workJob('sing'); award(capped('watch', 3)); }
    else if (kind === 'pepper'){ workJob('pepper'); award(capped('watch', 5)); }
    else if (kind === 'howl'){ badge('howl'); award(capped('watch', 10)); }
    else if (kind === 'record'){ badge('record'); award(capped('watch', 25)); }
  }
  // a catfish fact heard on the deck is a card
  function card(i){
    if (!GM || GM.n.cards[i]) return;
    GM.n.cards[i] = 1;
    var have = Object.keys(GM.n.cards).length;
    toast('Catfish card', have + ' of ' + FISH.length, 10, 'catfish');
    award(10); gameDirty = true;
    if (have >= FISH.length) badge('cards');
  }
  function heardFact(who, text){
    if (!GM || (who !== 'mel' && who !== 'leva')) return;
    for (var i = 0; i < FISH.length; i++){
      if (text.indexOf(FISH[i]) >= 0 || (who === 'leva' && text === FISH_QA[i][1])){ card(i); return; }
    }
  }
  var GAME = {
    // the chat, the rooms and the arcade tell the game what happened
    event: function(name, v){
      if (!GM) return;
      if (name === 'test'){ workJob('test'); badge('test'); award(capped('ask', 5)); }
      else if (name === 'skim' || name === 'vac'){ award(capped('ask', 5)); }
      else if (name === 'weather'){ workJob('weather'); award(capped('ask', 3)); }
      else if (name === 'connect'){ workJob('connect'); badge('connect'); }
      else if (name === 'treat'){ workJob('treat'); badge('treat'); award(capped('ask', 3)); }
      else if (name === 'trick'){ workJob('trick'); award(capped('ask', 2)); }
      else if (name === 'roll'){ badge('roll'); }
      else if (name === 'room' && ROOMS.indexOf(v) >= 0){
        var o = orderNow();
        if (!o.rooms[v]){ o.rooms[v] = 1; workJob('explore'); }
        if (v === 'pump') workJob('pump');
        GM.n.rooms[v] = 1;
        if (ROOMS.every(function(r){ return GM.n.rooms[r]; })) badge('explorer');
        gameDirty = true; save(); flushSoon();
      }
      else if (name === 'arcade'){
        var sc = v && +v.score || 0;
        workJob('invaders');
        if (sc >= 15) badge('gamer');
        if (v && v.won) badge('clear');
      }
      // Roof ball only reports what happened: a finished game with its score, or a long rally. What that's worth is
      // decided here, in one place, so it can move to the server when points turn into real rewards.
      else if (name === 'roofball' && v){
        if (v.kind === 'rally'){ if (+v.rally >= 10) badge('rally'); }
        else if (v.kind === 'game'){
          var you = +v.you || 0, them = +v.them || 0, won = !!v.won && you === 15 && them < 15, lost = !v.won && them === 15 && you < 15;
          if (!won && !lost) return;
          GM.n.roof = (+GM.n.roof || 0) + 1; if (won) GM.n.roofWins = (+GM.n.roofWins || 0) + 1;
          workJob('roofball');
          var rp = capped('play', won ? ROOF_PTS.won : ROOF_PTS.played);
          if (rp){ toast('Roof ball', won ? 'You won, ' + you + ' to ' + them : 'Good game, ' + you + ' to ' + them, rp, 'roof'); award(rp); }
          if (won) badge('roofball');
        }
        gameDirty = true; save(); flushSoon();
      }
    },
    spot: spotAri, netAt: netAt
  };
  // real Dearborn weather and your own clock, checked every few seconds. Test weather and test times don't count.
  function gameWatch(){
    if (!GM) return;
    var w = WXS();
    if (w && !w.test){
      var why = w.reason(), k = w.kind;
      if (why === 'rain' || k === 'rain' || k === 'drizzle') badge('rain');
      if (why === 'snow' || k === 'snow') badge('snow');
      if (why === 'storm') badge('storm');
      if (why === 'heat') badge('heat');
      if (why === 'wind') badge('wind');
    }
    if (!TIME_TEST){ var h = new Date().getHours(); if (h >= 21 || h < 5) badge('night'); else if (h < 8) badge('early'); }
    // Em and Mel catch up on a level you made while they were gone
    if (ready && W.clock > 15 && (GM.cheered || 0) < standing()){
      var late = cheer(GM.team ? 'lateTeam' : 'late', levelOf(GM.pts) + 1);
      if (late.length){ GM.cheered = standing(); convo(late); save(); }
    }
    // the work order gets written once the weather is in, so leva doesn't hand out pool jobs on a snow day
    if (!orderReady() && !(WXS() || (window.PoolWeather && window.PoolWeather.failed) || W.clock > 12)) return;
    var o = orderNow();
    if (!o.told){ o.told = true; setTimeout(function(){ toast(GM.hello ? "Today's work order" : 'leva left you a work order', 'Three jobs. See your crew card.', 0, 'clip'); GM.hello = true; save(); }, 4500); }
  }
  function gameStep(dt){
    if (!GM) return;
    watchClock -= dt; if (watchClock <= 0){ watchClock = 5; gameWatch(); }
    gameClock -= dt; if (gameClock <= 0 || gameDirty){ gameClock = 1; if (gameDirty){ gameDirty = false; renderGame(); } }
  }

  // ---- how it looks ----
  // pixel icons with a one pixel black outline, and the official leva heart for the top rank
  function iconCanvas(name){
    var c = document.createElement('canvas'); c.className = 'px-icon'; c.setAttribute('aria-hidden', 'true');
    if (name === 'heart'){
      c.width = 21; c.height = 20; c.getContext('2d').drawImage(heartImg(), 1, 1); return c;
    }
    c.width = 12; c.height = 12;
    var g = c.getContext('2d'), rows = GAME_ART.icons[name] || GAME_ART.icons.star, on = [];
    for (var y = 0; y < 12; y++){ on[y] = []; for (var x = 0; x < 12; x++) on[y][x] = y > 0 && y < 11 && x > 0 && x < 11 && rows[y - 1].charAt(x - 1) !== '.'; }
    for (var y2 = 0; y2 < 12; y2++) for (var x2 = 0; x2 < 12; x2++){
      if (on[y2][x2]){ g.fillStyle = GAME_ART.pal[rows[y2 - 1].charAt(x2 - 1)]; g.fillRect(x2, y2, 1, 1); }
      else if ((on[y2 - 1] && on[y2 - 1][x2]) || (on[y2 + 1] && on[y2 + 1][x2]) || on[y2][x2 - 1] || on[y2][x2 + 1]){ g.fillStyle = '#0A0A0A'; g.fillRect(x2, y2, 1, 1); }
    }
    return c;
  }
  // a few things can happen at once, like a spot, a badge and a new rank. They show one after another.
  var toastAt = 0;
  function toast(kind, name, pts, icon){
    var gap = window.matchMedia && window.matchMedia('(max-width: 560px)').matches ? 1500 : 900;
    var now = Date.now(), when = Math.max(now, toastAt + gap); toastAt = when;
    if (when > now) setTimeout(function(){ showToast(kind, name, pts, icon); }, when - now); else showToast(kind, name, pts, icon);
  }
  function showToast(kind, name, pts, icon){
    var box = document.getElementById('toasts'); if (!box) return;
    if (document.body.classList.contains('attop')){ setTimeout(function(){ showToast(kind, name, pts, icon); }, 700); return; }   // not on top of the picture
    var max = window.matchMedia && window.matchMedia('(max-width: 560px)').matches ? 2 : 3;
    while (box.children.length >= max) box.removeChild(box.firstChild);
    var t = document.createElement('div'); t.className = 'toast';
    t.appendChild(iconCanvas(icon));
    var tx = document.createElement('div'); tx.className = 't-text';
    var k = document.createElement('span'); k.className = 't-kind'; k.textContent = kind;
    var n = document.createElement('span'); n.className = 't-name'; n.textContent = name;
    tx.appendChild(k); tx.appendChild(n); t.appendChild(tx);
    if (pts){ var p = document.createElement('span'); p.className = 't-pts'; p.textContent = '+' + pts; t.appendChild(p); }
    box.appendChild(t);
    setTimeout(function(){ t.classList.add('bye'); setTimeout(function(){ if (t.parentNode) t.parentNode.removeChild(t); }, 320); }, 4200);
  }
  function mkEl(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pad4(n){ n = Math.max(0, Math.floor(n)); return n > 9999 ? String(n) : ('0000' + n).slice(-4); }
  function buildGame(){
    var q = function(id){ return document.getElementById(id); };
    gameUI = {pts: q('sb-pts'), rank: q('sb-rank'), rankLbl: q('sb-rank-lbl'), jobs: q('sb-jobs'), badges: q('sb-badges'), card: q('crew')};
    var sb = q('scorebar');
    if (sb) sb.addEventListener('click', function(){ if (gameUI.card) gameUI.card.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'}); });
    if (!gameUI.card) return;
    gameUI.rankIcon = q('crew-rank-icon'); gameUI.rankName = q('crew-rank-name'); gameUI.rankPts = q('crew-rank-pts');
    gameUI.bar = q('crew-bar'); gameUI.next = q('crew-next'); gameUI.ladder = q('crew-ladder');
    gameUI.jobList = q('crew-jobs'); gameUI.streak = q('crew-streak'); gameUI.count = q('crew-count'); gameUI.grid = q('crew-badges');
    gameUI.tiles = {};
    gameUI.tryout = q('crew-tryout'); gameUI.tryJobs = q('crew-tryjobs');
    LEVELS.forEach(function(r, i){
      var li = mkEl('li'); li.appendChild(iconCanvas('cap' + (i + 1))); li.appendChild(mkEl('b', null, (i + 1) + '. ' + r[0])); li.appendChild(mkEl('span', null, r[1] ? r[1] + ' pts' : 'start'));
      gameUI.ladder.appendChild(li); r.li = li;
    });
    var tl = mkEl('li', 'team-row'); tl.appendChild(iconCanvas('team')); tl.appendChild(mkEl('b', null, 'Swim Team')); tl.appendChild(mkEl('span', null, 'tryout'));
    gameUI.ladder.appendChild(tl); gameUI.teamLi = tl;
    // your towel: a picture of it, where it is, and the colors once you can pick one
    gameUI.towelCv = q('crew-towel-cv'); gameUI.towelText = q('crew-towel-text'); gameUI.towelPick = q('crew-towel-pick'); gameUI.towelNote = q('crew-towel-note');
    if (gameUI.towelPick) TOWEL_COLORS.forEach(function(c){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'swatch'; b.style.setProperty('--c', c[2]);
      b.setAttribute('aria-label', c[1] + ' towel'); b.setAttribute('aria-pressed', 'false'); b.title = c[1];
      b.addEventListener('click', function(){
        if (!GM || levelOf(GM.pts) + 1 < COLOR_AT) return;
        GM.towel = c[0]; save(); gameDirty = true; renderGame();
        if (ready) towelTag();
      });
      gameUI.towelPick.appendChild(b); c.el = b;
    });
    BADGES.forEach(function(b){
      var li = mkEl('li', 'badge locked' + (b.park ? ' from-park' : '')); li.appendChild(iconCanvas(b.icon));
      var d = mkEl('div'); d.appendChild(mkEl('b', null, b.name)); d.appendChild(mkEl('span', null, b.desc)); li.appendChild(d);
      li.appendChild(mkEl('em', 'b-pts', '+' + b.pts));
      var sr = mkEl('span', 'sr', 'Not earned yet.'); li.appendChild(sr); li.sr = sr;
      gameUI.grid.appendChild(li); gameUI.tiles[b.id] = li;
    });
  }
  function renderGame(){
    if (!GM || !gameUI) return;
    var o = orderReady() ? GM.order : null, done = o ? o.jobs.filter(function(j){ return j.n >= JOBS[j.id].need; }).length : 0, nb = Object.keys(GM.badges).length, ri = levelOf(GM.pts), r = LEVELS[ri], nx = LEVELS[ri + 1], n = ri + 1, team = !!GM.team;
    if (gameUI.pts){ var txt = pad4(GM.pts); if (gameUI.pts.textContent !== txt){ gameUI.pts.textContent = txt; gameUI.pts.classList.remove('bump'); void gameUI.pts.offsetWidth; gameUI.pts.classList.add('bump'); } }
    if (gameUI.rank){ var top = team ? 'SWIM TEAM' : r[0].toUpperCase(); if (gameUI.rank.textContent !== top) gameUI.rank.textContent = top; }
    if (gameUI.rankLbl){ var lb = 'Level ' + n; if (gameUI.rankLbl.textContent !== lb) gameUI.rankLbl.textContent = lb; }
    if (gameUI.jobs) gameUI.jobs.textContent = o ? done + '/3' : '-/3';
    if (gameUI.badges) gameUI.badges.textContent = nb + '/' + BADGES.length;
    if (!gameUI.card) return;
    var icon = team ? 'team' : 'cap' + n;
    if (gameUI.rankIcon && gameUI.rankIcon.dataset.icon !== icon){ var ic = iconCanvas(icon); ic.id = 'crew-rank-icon'; ic.dataset.icon = icon; gameUI.rankIcon.parentNode.replaceChild(ic, gameUI.rankIcon); gameUI.rankIcon = ic; }
    gameUI.rankName.textContent = team ? 'Swim Team' : r[0];
    gameUI.rankPts.textContent = 'Level ' + n + ' \u00b7 ' + GM.pts + (GM.pts === 1 ? ' point' : ' points');
    var tr = GM.tryout, tryDone = tr ? TRY_IDS.filter(function(k){ return tr.n[k] >= TRYOUT[k].need; }).length : 0;
    var pct = team ? 100 : nx ? Math.round((GM.pts - r[1]) / (nx[1] - r[1]) * 100) : Math.round(tryDone / TRY_IDS.length * 100);
    gameUI.bar.style.setProperty('--v', Math.max(0, Math.min(100, pct)) + '%');
    gameUI.next.textContent = team ? 'You made the Swim Team. leva says thanks.' : nx ? (nx[1] - GM.pts) + ' more to Level ' + (n + 1) + ': ' + nx[0] + '.'
      : 'Top level. The Swim Team tryout is open. ' + (tryDone ? tryDone + ' of 3 done.' : 'Three jobs to make the team.');
    LEVELS.forEach(function(x, i){ x.li.className = team || i < ri ? 'past' : i === ri ? 'at' : ''; });
    if (gameUI.teamLi){ gameUI.teamLi.className = 'team-row' + (team ? ' at' : ''); var tsp = gameUI.teamLi.lastChild, tt = team ? 'made it' : 'tryout'; if (tsp.textContent !== tt) tsp.textContent = tt; }
    if (gameUI.tryout){
      var showTry = !!(tr && !team); if (gameUI.tryout.hidden === showTry) gameUI.tryout.hidden = !showTry;
      if (showTry){
        gameUI.tryJobs.textContent = '';
        TRY_IDS.forEach(function(id){
          var J = TRYOUT[id], v = tr.n[id], fin = v >= J.need, li = mkEl('li', fin ? 'done' : '');
          li.appendChild(mkEl('span', 'box'));
          var t = mkEl('span', 'jt', J.text); if (J.need > 1 && !fin) t.appendChild(mkEl('em', null, ' ' + v + ' of ' + J.need)); li.appendChild(t);
          li.appendChild(mkEl('b', null, '+' + TRY_PTS)); gameUI.tryJobs.appendChild(li);
        });
      }
    }
    renderTowel(n, team);
    gameUI.jobList.textContent = '';
    if (!o){ gameUI.jobList.appendChild(mkEl('li', 'wait', "leva is writing up today's work order.")); gameUI.streak.textContent = ''; }
    else o.jobs.forEach(function(j){
      var need = JOBS[j.id].need, fin = j.n >= need, li = mkEl('li', fin ? 'done' : '');
      li.appendChild(mkEl('span', 'box'));
      var t = mkEl('span', 'jt', JOBS[j.id].text); if (need > 1 && !fin) t.appendChild(mkEl('em', null, ' ' + j.n + ' of ' + need)); li.appendChild(t);
      li.appendChild(mkEl('b', null, '+' + JOB_PTS)); gameUI.jobList.appendChild(li);
    });
    var s = GM.streak, live = s.last === today() || s.last === yesterday();
    if (o) gameUI.streak.textContent = o.done ? "Today's work order is done. " + (s.n > 1 ? s.n + ' days in a row.' : 'Come back tomorrow for a new one.') + (s.best > 1 ? ' Best streak: ' + s.best + ' days.' : '')
      : 'Finish all three for ' + ORDER_BONUS + ' bonus points. ' + (live && s.n ? 'Keep your ' + s.n + (s.n === 1 ? ' day' : ' days') + ' going.' : 'Do it again tomorrow to start a streak.');
    gameUI.count.textContent = nb + ' of ' + BADGES.length;
    BADGES.forEach(function(b){
      var t = gameUI.tiles[b.id], got = !!GM.badges[b.id], cls = 'badge' + (b.park ? ' from-park' : '') + (got ? '' : ' locked') + (GM.fresh === b.id ? ' new' : '');
      if (t.className !== cls) t.className = cls;
      var srt = got ? 'Earned.' : 'Not earned yet.'; if (t.sr.textContent !== srt) t.sr.textContent = srt;
    });
  }
  function renderTowel(n, team){
    if (!gameUI.towelText) return;
    var has = n >= TOWEL_AT, pickOk = n >= COLOR_AT, cur = GM.towel || TOWEL_COLORS[0][0];
    var txt = !has ? 'Make Level ' + TOWEL_AT + ' and leva puts a towel out for you on the deck.'
      : "It's on the south deck, on the lounge chair closest to the lap pool." + (reduce ? '' : ' Tap it on the map.') + (team ? ' Team stripe and all.' : '');
    if (gameUI.towelText.textContent !== txt) gameUI.towelText.textContent = txt;
    var note = !has ? '' : !pickOk ? 'Pick its color at Level ' + COLOR_AT + '.' : team ? '' : 'Make the Swim Team and it gets a team stripe.';
    if (gameUI.towelNote && gameUI.towelNote.textContent !== note) gameUI.towelNote.textContent = note;
    if (gameUI.towelPick){
      var lock = !pickOk; if (gameUI.towelPick.hidden === has) gameUI.towelPick.hidden = !has;
      TOWEL_COLORS.forEach(function(c){ if (!c.el) return; c.el.disabled = lock; var on = String(c[0] === cur); if (c.el.getAttribute('aria-pressed') !== on) c.el.setAttribute('aria-pressed', on); });
    }
    var cv = gameUI.towelCv, key = [has, cur, team].join();
    if (cv && cv.dataset.k !== key){
      cv.dataset.k = key; var g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
      if (has) paintTowel(g, 1, 1, towelColor(), team);
      else { g.save(); g.globalAlpha = 0.35; paintTowel(g, 1, 1, '#b9b9c2', false); g.restore(); }
      cv.classList.toggle('locked', !has);
    }
  }
  function gameInit(){
    GM = MEM.game;
    // swim levels took over from the old ranks. Your points carry over, so you start on the level they're worth,
    // with whatever that level unlocks, and a word from leva about it.
    var fresh = typeof GM.lvl !== 'number';
    if (fresh || GM.lvl !== levelOf(GM.pts)) GM.lvl = levelOf(GM.pts);
    if (GM.tryout && (typeof GM.tryout !== 'object' || !GM.tryout.n)) GM.tryout = {at: Date.now(), n: {}};
    if (GM.tryout) TRY_IDS.forEach(function(k){ if (typeof GM.tryout.n[k] !== 'number') GM.tryout.n[k] = 0; });
    if (GM.towel && !TOWEL_COLORS.some(function(c){ return c[0] === GM.towel; })) GM.towel = null;
    var n0 = GM.lvl + 1, opened = n0 >= TOP && !GM.tryout && !GM.team;
    if (opened) GM.tryout = {at: Date.now(), n: {sprint: 0, distance: 0, relay: 0}};
    if (fresh){
      GM.cheered = standing();
      if (GM.pts > 0) setTimeout(function(){
        toast('Swim levels are here', 'Level ' + n0 + ': ' + LEVELS[n0 - 1][0], 0, 'cap' + n0);
        if (n0 >= TOWEL_AT){ toast('Unlocked', 'Your towel on the deck', 0, 'towel'); towelTag(); }
        if (n0 >= COLOR_AT) toast('Unlocked', 'Pick your towel color', 0, 'towel');
        if (opened) toast('Unlocked', 'Swim Team tryout', 0, 'team');
        convo([['leva', 'Something new: swim levels. Your points put you at Level ' + n0 + ', ' + LEVELS[n0 - 1][0] + '.', 0, null, true]].concat(n0 >= TOWEL_AT ? [['leva', 'I put a towel out for you, too. South deck, on the chair by the lap pool.', 0, null, true]] : []));
      }, 3000);
    } else if (opened) setTimeout(function(){ toast('Unlocked', 'Swim Team tryout', 0, 'team'); }, 3000);
    save();
    if (GM.cheered == null) GM.cheered = standing();
    buildGame();
    var stage = document.getElementById('stage');
    if (stage) stage.addEventListener('click', function(e){
      if (!ready || reduce || !GM) return;
      if (e.target.closest && e.target.closest('button, a')) return;
      var r = stage.getBoundingClientRect(), s = r.width / 1440; if (!s) return;
      var x = (e.clientX - r.left) / s / 2, y = (e.clientY - r.top) / s / 2;
      var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches, pad = coarse ? 5 : 2;
      if (hasTowel() && x >= MY_TOWEL[0] - pad && x <= MY_TOWEL[0] + 10 + pad && y >= MY_TOWEL[1] - pad && y <= MY_TOWEL[1] + 14 + pad){ towelTag(); return; }
      if (netAt(x, y, coarse ? 16 : 10)){ var a = document.activeElement; if (a && a.classList && a.classList.contains('spot')) a.blur(); }
      else if (on(WATER, x, y)) fx.push({k: 'scoop', x: x, y: y, t: 0, life: 0.4, faint: true});
    });
    window.addEventListener('leva-room', function(e){ GAME.event('room', e.detail && e.detail.id); });
    window.addEventListener('leva-arcade', function(e){ GAME.event('arcade', e.detail); });
    window.addEventListener('leva-roofball', function(e){ GAME.event('roofball', e.detail); });
    // the park, in another tab or since your last visit
    setTimeout(function(){ parkMerge(); }, 1800);
    window.addEventListener('storage', function(e){ if (window.LevaCard && e.key === window.LevaCard.PARK_KEY) parkMerge(); });
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) parkMerge(); });
    window.addEventListener('pageshow', function(){ parkMerge(); });
    gameDirty = true; renderGame();
    // write up today's order as soon as the weather is in, even before the map scrolls into view
    var tries = 0, wt = setInterval(function(){
      if (orderReady() || ++tries > 15){ clearInterval(wt); return; }
      if (WXS() || (window.PoolWeather && window.PoolWeather.failed) || tries > 12){ orderNow(); gameDirty = true; renderGame(); clearInterval(wt); }
    }, 1000);
  }

  // ================= setup =================
  function init(a){
    api = a; lv = a.leva; reduce = !!a.reduce;
    load();
    MEM.visits++;
    gameInit();
    if (MEM.chem){ W.ph = MEM.chem.ph; W.cl = MEM.chem.cl; W.measured = MEM.chem.measured || null; }
    else { W.ph = 7.72 + Math.random() * 0.06; W.cl = 1.25 + Math.random() * 0.15; }
    // drift a little for the time you were gone, so there is something to do when you come back
    W.ph = Math.min(7.95, W.ph + 0.08); W.cl = Math.max(0.9, W.cl - 0.25);
    bubbleLayer = document.getElementById('bubbles');
    var wxc = document.getElementById('wxc');
    if (window.PoolWeather && wxc){
      window.PoolWeather.init(wxc, WORLD);
      window.PoolWeather.onChange(function(){ boardDirty = true; if (reduce && api.redraw) api.redraw(); });
    }
    board = {
      ph: document.getElementById('b-ph'), cl: document.getElementById('b-cl'), phg: document.getElementById('g-ph'), clg: document.getElementById('g-cl'),
      tested: document.getElementById('b-tested'), leaves: document.getElementById('b-leaves'), today: document.getElementById('b-today'), log: document.getElementById('b-log'),
      s: {leva: document.getElementById('s-leva'), ari: document.getElementById('s-ari'), m: document.getElementById('s-m'), mel: document.getElementById('s-mel'), yenny: document.getElementById('s-yenny'), gma: document.getElementById('s-gma')},
      k: {leva: document.getElementById('k-leva'), ari: document.getElementById('k-ari'), m: document.getElementById('k-m'), mel: document.getElementById('k-mel'), yenny: document.getElementById('k-yenny'), gma: document.getElementById('k-gma')}
    };
    if (!board.ph) board = null;
    for (var i = 0; i < 4; i++){ var p = randomWater(['lap', 'lap', 'dive', 'zero'][i]); W.leaves.push({x: p[0], y: p[1], vx: 0, vy: 0, pool: ['lap', 'lap', 'dive', 'zero'][i], c: ['#6b8e23', '#8a6a3a', '#a7c957', '#b5651d'][i], k: i * 1.7}); }
    var im = new Image();
    im.onload = function(){
      castImg = im; ready = true;
      bandStep();
      lv.hidden = false; lv.x = PLACES.pump.door[0]; lv.y = PLACES.pump.door[1]; lv.act = null;
      levaPlan([act('watch', 2.5, {face: 's'})], 'starting his rounds');
      var den = snap(SMALL, 270, 94); ari.x = den[0]; ari.y = den[1];
      ariPlan([act('happy', 3)], 'wagging');
      var wr = wxWhy(), stayHome = wr === 'tornado' || wr === 'storm';
      if (!api.isOpen() || stayHome) firstDay = false;
      if (api.isOpen() && !stayHome && wxSettled()){ familyIn(false); arriveKid(kids.m, false); arriveKid(kids.mel, false); arriveYen(false); if (new Date().getHours() >= 11) gmaAlreadyHere(); firstDay = false; }
      else if (api.isOpen() && (wr === 'storm' || wr === 'tornado')){ familyIn(false); yen.task = wr === 'tornado' ? 'inside with the girls for the tornado warning' : 'waiting out the storm inside with the girls'; }
      else {
        kids.m.task = kids.mel.task = api.isOpen() ? ({tornado: 'inside for the tornado warning', storm: 'waiting out the storm inside', snow: 'home. No swimming in the snow.', cold: 'home. Too cold to swim today.'}[wr]) : 'home for the night';
        kids.m.hidden = kids.mel.hidden = true; kids.m.awayWhy = kids.mel.awayWhy = api.isOpen() ? wr : null;
      }
      if (!MEM.log.length) log('A new day at Levagood Pool.', 'leva');
      if (MEM.visitor.name) setTimeout(function(){ say('leva', 'Welcome back, ' + MEM.visitor.name + '.'); }, 1800);
      renderBoard();
      makeSpots();
      if (reduce) staticFrame();
    };
    im.onerror = function(){ console.error('leva pool: could not load pool/cast.png'); };
    im.src = 'pool/cast.png?v=5';
    document.addEventListener('visibilitychange', function(){ if (document.hidden){ MEM.chem = {ph: W.ph, cl: W.cl, measured: W.measured}; save(); } });
  }
  var spots = {};
  function makeSpots(){
    var stage = document.getElementById('stage'); if (!stage) return;
    [['leva', 'LEVA', 'talk to leva', 40, 58], ['ari', 'ARI', 'say hi to Ari', 34, 26], ['m', 'EM', 'talk to Em', 26, 44], ['mel', 'MEL', 'talk to Mel', 26, 44], ['yenny', 'YENNY', 'talk to Yenny', 26, 50], ['gma', 'GRANDMA', 'talk to Grandma Sweetheart', 26, 44]].forEach(function(d){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'spot link cast-spot'; b.tabIndex = -1; b.hidden = true;
      b.style.width = d[3] + 'px'; b.style.height = d[4] + 'px'; b.setAttribute('aria-label', d[1] + ', ' + d[2]);
      var tip = document.createElement('span'); tip.className = 'tip'; var tb = document.createElement('b'); tb.textContent = d[1]; var ts = document.createElement('span'); ts.textContent = d[2];
      tip.appendChild(tb); tip.appendChild(ts); b.appendChild(tip);
      b.addEventListener('click', function(e){
        e.stopPropagation();
        // the label steps aside for a moment so you can see your points go up
        if (d[0] === 'ari' && ari.inWater){ spotAri(); b.classList.add('quiet'); setTimeout(function(){ b.classList.remove('quiet'); }, 2500); return; }
        if (window.levaChat) window.levaChat.open(d[0]);
      });
      stage.appendChild(b); spots[d[0]] = {el: b, w: d[3], h: d[4], ts: ts, say: d[2], label: d[1] + ', ' + d[2]};
    });
    // a screen reader hears when Ari jumps in, since that's the one thing on the map you have to catch in time
    srNote = document.createElement('div'); srNote.className = 'sr'; srNote.setAttribute('aria-live', 'polite');
    stage.parentNode.appendChild(srNote);
  }
  var srNote = null;
  function placeSpots(){
    for (var id in spots){
      var sp = spots[id], a = id === 'leva' ? lv : id === 'ari' ? ari : ACT[id];
      var show = (id === 'leva' ? !lv.hidden : id === 'ari' ? !ari.hidden : (a.here && !a.hidden)) && !walled(a.x, a.y);
      if (sp.el.hidden === show) sp.el.hidden = !show;
      if (!show) continue;
      // Ari in the pool is a bigger target, so you can tap him on a phone
      var swim = id === 'ari' && a.inWater, w = swim ? 84 : sp.w, h = swim ? 60 : a.inWater ? Math.round(sp.h * 0.55) : sp.h;
      sp.el.style.left = Math.round(a.x * 2 - w / 2) + 'px'; sp.el.style.top = Math.round(swim ? a.y * 2 - 38 : a.y * 2 - h + 2) + 'px';
      if (sp.lastH !== h || sp.lastW !== w){ sp.el.style.height = h + 'px'; sp.el.style.width = w + 'px'; sp.lastH = h; sp.lastW = w; }
      var st = id !== 'ari' ? '' : !swim ? 'out' : ari.spotted || ari.noticed ? 'on' : 'in';
      if (id === 'ari' && sp.st !== st){ sp.st = st; sp.ts.textContent = st === 'in' ? "he's in the pool! tap him" : st === 'on' ? "leva's on his way" : sp.say; sp.el.setAttribute('aria-label', st === 'in' ? "ARI, he's in the pool, tap to tell leva" : st === 'on' ? "ARI, leva's on his way" : sp.label);
        // the moving spots stay out of the tab order, except Ari while he's in the pool, so the keyboard can spot him too
        sp.el.tabIndex = st === 'in' ? 0 : -1;
        if (srNote && !reduce) srNote.textContent = st === 'in' ? 'Ari just jumped in the pool. Tab to him and press Enter to tell leva.' : ''; }
    }
  }
  function staticFrame(){
    // with reduced motion there is one still frame: leva on the deck, Ari by the pump room, Em and Mel on their towels
    lv.hidden = false; lv.x = 263; lv.y = 109; lv.act = 'kit'; lv.face = 'e';
    ari.act = 'sleep';
    placeSpots();
    if (api.redraw) api.redraw();
  }

  // ================= what the chat can see and ask =================
  var chat = {
    snapshot: function(){
      var m = W.measured, fav = favSpot();
      return {
        open: api ? api.isOpen() : true, time: api ? (api.isNight() ? 'night' : api.isDusk() ? 'dusk' : 'day') : 'day',
        measured: m ? {ph: m.ph, cl: m.cl, pool: POOLS[m.pool].name, ago: ago(m.at)} : null,
        leaves: W.leaves.length, leavesBy: (function(){ var by = {lap: 0, zero: 0, dive: 0}; W.leaves.forEach(function(l){ by[l.pool] = (by[l.pool] || 0) + 1; }); return by; })(),
        levaTask: B.task, levaHidden: lv ? lv.hidden : false,
        ari: {task: ari.task, inWater: ari.inWater, where: ari.inWater ? SPOT_NAME[ari.spot] : null, swims: MEM.today.ariSwims, best: MEM.ari.best ? SPOT_NAME[MEM.ari.best] : null, sit: MEM.ari.sit >= 1, paw: MEM.ari.paw >= 1,
          roll: MEM.ari.roll, rolls: MEM.ari.roll >= 1, treatsToday: MEM.today.treats, treatLimit: TREAT_LIMIT, treats: MEM.ari.treats, tricks: ariTricks(), hidden: !!ari.hidden, inside: ari.inside || null},
        watch: fav ? SPOT_NAME[fav] : null,
        m: {here: kids.m.here, task: kids.m.task, skills: skillLine('m'), inWater: kids.m.inWater, volleyBest: MEM.m.volleyBest, bestToday: MEM.today.volleyBest, volleys: MEM.m.volleys, rallyBest: MEM.m.rallyBest, cannonball: MEM.m.cannonball >= 1},
        yenny: {here: yen.here && !yen.hidden, task: yen.task, inWater: yen.inWater, coached: MEM.yenny.coached, drills: Math.min(COACH_TIPS.length, MEM.yenny.tips), lunches: MEM.yenny.lunches, snacks: MEM.yenny.snacks, lunchToday: !!MEM.today.lunch, snacksToday: MEM.today.snacks || 0,
          favLunch: (function(){ var f = MEM.yenny.likes, b = null, v = 0; for (var k in f) if (f[k] > v){ v = f[k]; b = LUNCH[+k][0]; } return b; })(), facts: YEN_QA.slice(0, MEM.yenny.facts).map(function(q){ return q[1]; }), trioBest: MEM.yenny.trioBest, car: car.state},
        gma: {here: gma.here && !gma.hidden && !gma.lot, task: gma.task, snacks: MEM.gma.snacks, heard: MEM.gma.heard, news: MEM.gma.news, facts: GMA_QA.slice(0, MEM.gma.facts).map(function(q){ return q[1]; }), car: cut.state,
          favs: (function(){ var o = {}; ['m', 'mel'].forEach(function(id){ var b = favFor(id); if (b !== null) o[id] = GMA_SNACK[b]; }); return o; })()},
        mel: {here: kids.mel.here, task: kids.mel.task, skills: skillLine('mel'), inWater: kids.mel.inWater, facts: MEM.mel.facts, fish: MEM.mel.fish, fishFacts: FISH.slice(0, MEM.mel.fish), newFacts: MEM.today.newFacts, sings: MEM.mel.sings, bump: MEM.mel.bump, float: MEM.mel.float >= 1},
        jokes: MEM.leva.jokes.map(function(q){ for (var i = 0; i < JOKES.length; i++) if (JOKES[i][0] === q) return JOKES[i]; return [q, '']; }), today: Object.assign({}, MEM.today),
        log: MEM.log.slice(-8).map(function(l){ return clock(l.t) + ' ' + l.text; }),
        visitor: MEM.visitor,
        game: GM ? (function(){
          if (!orderReady() && (WXS() || (window.PoolWeather && window.PoolWeather.failed))){ orderNow(); gameDirty = true; }
          var ri = levelOf(GM.pts), nx = LEVELS[ri + 1], o = orderReady() ? GM.order : null, tr = GM.tryout && !GM.team ? GM.tryout : null;
          return {pts: GM.pts, level: ri + 1, levelName: LEVELS[ri][0], rank: 'Level ' + (ri + 1) + ', ' + LEVELS[ri][0] + (GM.team ? ', on the Swim Team' : ''),
            next: nx ? {level: ri + 2, name: nx[0], need: nx[1] - GM.pts} : null, team: !!GM.team,
            tryout: tr ? TRY_IDS.map(function(id){ return {text: TRYOUT[id].text, say: TRYOUT[id].say, done: tr.n[id] >= TRYOUT[id].need, n: tr.n[id], need: TRYOUT[id].need}; }) : null,
            towel: ri + 1 >= TOWEL_AT ? (GM.towel || TOWEL_COLORS[0][0]) : null, badges: Object.keys(GM.badges).length, total: BADGES.length,
            order: o ? o.jobs.map(function(j){ return {text: JOBS[j.id].text, say: JOBS[j.id].say, done: j.n >= JOBS[j.id].need}; }) : [], streak: GM.streak.n};
        })() : null,
        weather: (function(){ var w = WXS(); return w ? {kind: w.kind, summary: w.summary(), tempF: w.tempF, windMph: w.windMph, why: w.reason(), alert: w.alert ? {event: w.alert.event, headline: w.alert.headline} : null, source: w.source(), test: w.test} : (window.PoolWeather && window.PoolWeather.failed ? {down: true} : null); })()
      };
    },
    // the chat window opened or a message went out: leva stops and faces you
    attend: function(secs){
      if (!ready) return 'no';
      if (B.rescue) return 'busy';
      // in lightning or a tornado warning he answers from inside and doesn't come out on the deck
      var why = wxWhy(); if (why === 'storm' || why === 'tornado') return 'inside';
      if (lv.hidden){ levaPlan(leaveBuilding().concat([act('talk', secs || 10, {face: 's'})]), 'coming out to talk'); B.talking = 0; return 'coming'; }
      B.talking = Math.max(B.talking, secs || 10); B.talkTo = null; B.talkWith = 'you'; return 'ok';
    },
    think: function(on){ var why = wxWhy(); B.thinking = !!on; if (on && !B.rescue && why !== 'storm' && why !== 'tornado'){ B.talking = Math.max(B.talking, 12); B.talkTo = null; B.talkWith = 'you'; } },
    say: function(text){ if (ready) say('leva', text.length > 90 ? text.slice(0, 87).replace(/\s+\S*$/, '') + '...' : text); },
    sayAs: function(id, text){ if (ready && NAME[id]) say(id, text.length > 90 ? text.slice(0, 87).replace(/\s+\S*$/, '') + '...' : text); },
    // who's around to talk. Em and Mel only chat while they're at the pool.
    who: function(id){
      if (!ready) return {here: false, task: ''};
      if (id === 'leva') return {here: true, task: B.task};
      if (id === 'ari') return {here: true, task: ari.task, inWater: ari.inWater, hidden: !!ari.hidden};
      var k = id === 'yenny' ? yen : id === 'gma' ? gma : kids[id]; if (!k) return {here: false, task: ''};
      return {here: !!(k.here && !k.hidden && !k.leaving && !k.lot), task: k.task, inWater: k.inWater, leaving: !!k.leaving};
    },
    // whoever you're talking to stops what they're doing and faces you for a few seconds
    attendChar: function(id, secs){
      if (!ready) return 'no';
      if (id === 'leva') return chat.attend(secs);
      var a = id === 'ari' ? ari : id === 'yenny' ? yen : id === 'gma' ? gma : kids[id]; if (!a) return 'no';
      if (id !== 'ari' && (!a.here || a.hidden || a.leaving)) return 'away';
      if (a.hopping || a.inWater && id === 'ari' || a.hidden || (lesson && (lesson.teacher === a || lesson.learner === a)) || (VB && VB.a !== VB.b && (VB.a === a || VB.b === a || (VB.ring && VB.ring.indexOf(a) >= 0)))) return 'busy';
      if (!(a.talking > 0) && id !== 'ari') a.talkWave = 1.4;
      a.talking = Math.max(a.talking || 0, secs || 10);
      return 'ok';
    },
    charDo: function(id, what){
      if (!ready) return 'no';
      if (id === 'ari'){
        if (ari.inWater || ari.hidden || ari.hopping) return 'busy';
        ari.talking = Math.max(ari.talking || 0, 4);
        if (what === 'treat'){ if (!giveTreat(null)) return 'limit'; ari.talkAct = 'happy'; save(); GAME.event('treat'); return 'ok'; }
        if (what === 'sit'){ var ks = MEM.ari.sit >= 1; MEM.ari.sit = Math.min(1, MEM.ari.sit + 0.05); ari.talkAct = ks ? 'sit' : 'happy'; save(); GAME.event('trick'); return ks ? 'ok' : 'learning'; }
        if (what === 'shake'){ var kp = MEM.ari.paw >= 1; MEM.ari.paw = Math.min(1, MEM.ari.paw + 0.05); ari.talkAct = 'happy'; save(); GAME.event('trick'); return kp ? 'ok' : 'learning'; }
        if (what === 'roll'){
          var before = MEM.ari.roll; MEM.ari.roll = Math.min(1, before + 0.25); ari.talkAct = 'roll'; save(); boardDirty = true; GAME.event('trick');
          if (MEM.ari.roll >= 1 && before < 1){ log('Ari learned to roll over. A visitor in the chat taught him.', 'ari'); GAME.event('roll'); return 'learned'; }
          return MEM.ari.roll >= 1 ? 'ok' : 'learning';
        }
        if (what === 'speak'){ ari.talkAct = 'happy'; return 'ok'; }
        return 'no';
      }
      if (id === 'gma'){
        if (!gma.here || gma.hidden || gma.leaving || gma.lot) return 'away';
        if (what === 'wave'){ gma.talkWave = 1.6; gma.talking = Math.max(gma.talking || 0, 2); return 'ok'; }
        gma.talking = 0;
        if (what === 'snack'){ if (!okOut()) return 'weather'; if (W.clock - GMA.lastCall < 45) return 'soon'; if (!callKids()) return 'noother'; return 'ok'; }
        if (what === 'treat'){ if (MEM.today.treats >= TREAT_LIMIT) return 'limit'; if (!ariToGma()) return 'noari'; return 'ok'; }
        if (what === 'news'){ gmaNews(); return 'ok'; }
        if (what === 'walk'){ if (!okOut() || wxWhy() === 'snow') return 'weather'; gmaStroll(); return 'ok'; }
        return 'no';
      }
      if (id === 'yenny'){
        if (!yen.here || yen.hidden || yen.leaving || yen.lot) return 'away';
        if (yen.hopping || (VB && (VB.a === yen || VB.b === yen || (VB.ring && VB.ring.indexOf(yen) >= 0)))) return 'busy';
        if (what === 'wave'){ yen.talkWave = 1.6; yen.talking = Math.max(yen.talking || 0, 2); return 'ok'; }
        if (yen.inWater) return 'wet';
        yen.talking = 0;
        if (what === 'coach'){ if (bandNight()) return 'band'; if (!girlFree(kids.m)) return 'noother'; coachEm(); return 'ok'; }
        if (what === 'trio'){ if (bandNight()) return 'band'; if (!girlFree(kids.m) || !girlFree(kids.mel)) return 'noother'; trio(); return 'ok'; }
        if (what === 'swim'){ if (chilly()) return 'weather'; if (!girlFree(kids.mel)) return 'noother'; swimWithMel(); return 'ok'; }
        if (what === 'lunch' || what === 'snack'){ if (W.clock - YEN.lastFood < 60) return 'soon'; if (!okOut()) return 'weather'; if (what === 'lunch' && !MEM.today.lunch) nuttyRun('lunch'); else if (Math.random() < 0.5) nuttyRun('snack'); else foodRun('snack'); return 'ok'; }
        if (what === 'treat'){ if (MEM.today.treats >= TREAT_LIMIT) return 'limit'; if (!ariToYen('pets')) return 'noari'; setTimeout(function(){ yenTreat(); }, 2500); return 'ok'; }
        return 'no';
      }
      var k = kids[id]; if (!k || !k.here || k.hidden || k.leaving) return 'away';
      if (k.hopping || (lesson && (lesson.teacher === k || lesson.learner === k)) || (VB && VB.a !== VB.b && (VB.a === k || VB.b === k))) return 'busy';
      if (what === 'wave'){ k.talkWave = 1.6; k.talking = Math.max(k.talking || 0, 2); return 'ok'; }
      if (k.inWater) return 'wet';
      k.talking = 0;
      if (what === 'cannonball' && id === 'm'){ kidPlan(k, swimSteps(k, 'dive', 8, 'cannonball').concat(towelSteps(k, 6)), 'doing a cannonball for you'); return 'ok'; }
      // Friday nights the band is set up right where they play
      if ((what === 'volley' || what === 'rally') && bandNight()) return 'band';
      if (what === 'volley' && id === 'm'){ pickKid.lastVolley = W.clock; kidPlan(k, volleySteps(k).concat(towelSteps(k, 5)), 'practicing volleyball'); return 'ok'; }
      if (what === 'rally' || what === 'volley'){
        var o = kids[id === 'm' ? 'mel' : 'm'];
        if (!o.here || o.hidden || o.leaving || o.inWater || o.hopping || (lesson && (lesson.teacher === o || lesson.learner === o))) return 'noother';
        o.talking = 0; startRally(kids.m, kids.mel, k); return 'ok';
      }
      if (what === 'float' && id === 'mel'){ kidPlan(k, swimSteps(k, 'zero', 8, 'float').concat(towelSteps(k, 6)), 'doing a back float for you'); return 'ok'; }
      if (what === 'sing' && id === 'mel'){ pickKid.lastSing = W.clock; kidPlan(k, singSteps(k), 'singing her favorite song'); return 'ok'; }
      return 'no';
    },
    // things you can ask leva to go do on the deck
    doTask: function(what){
      if (!ready) return false;
      if (B.rescue && what !== 'ari') return 'busy';
      // lightning or a tornado warning keeps him inside, no matter who asks
      var why = wxWhy(); if (why === 'storm' || why === 'tornado') return 'weather';
      if (what === 'vac' && !noSwimmers()) return 'open';
      B.talking = 0;
      if (what === 'vac'){ levaPlan(planVac(), 'vacuuming the lap pool for you'); GAME.event('vac'); return true; }
      if (what === 'test'){ var p = ['lap', 'zero', 'dive'][Math.floor(Math.random() * 3)]; levaPlan(planTest(p), 'testing ' + POOLS[p].name + ' for you'); GAME.event('test'); return true; }
      if (what === 'skim'){ var w = nearestLeafPool(); if (!w) return 'clean'; levaPlan(planSkim(w), 'skimming ' + POOLS[w].name + ' for you'); GAME.event('skim'); return true; }
      if (what === 'pump'){ levaPlan(planRest(), 'checking the pumps'); return true; }
      if (what === 'ari'){ if (ari.inWater){ ari.noticeT = 99; return true; } var p2 = snap(BIG, ari.x + 14, ari.y); levaPlan(leaveBuilding().concat([go(p2[0], p2[1]), act('watch', 5, {face: ari.x < p2[0] ? 'w' : 'e'})]), 'checking on Ari'); setTimeout(function(){ convo([['leva', 'Hey, buddy.'], ['ari', 'Hi! Are we swimming?'], ['leva', 'No.']]); }, 4000); return true; }
      if (what === 'wave'){ levaPlan(leaveBuilding().concat([act('talk', 4, {face: 's'})]), 'waving at you'); say('leva', 'Hey there!'); return true; }
      return false;
    },
    remember: function(k, v){
      if (k === 'name'){ MEM.visitor.name = v; } if (k === 'topic'){ MEM.visitor.topics[v] = (MEM.visitor.topics[v] || 0) + 1; } if (k === 'chat') MEM.visitor.chats++;
      if (k === 'met'){ MEM.visitor.met[v] = (MEM.visitor.met[v] || 0) + 1; } if (k === 'like'){ MEM.visitor.likes[v] = true; }
      save();
    },
    forget: function(){ MEM.visitor = {name: '', chats: 0, topics: {}, met: {}, likes: {}}; save(); },
    // the chat tells the game when you asked leva about the weather or how levagood got its name
    game: function(name, v){ if (ready) GAME.event(name, v); },
    ready: function(){ return ready; }
  };

  window.PoolLife = {init: init, step: step, drawCast: drawCast, stepLeva: stepLeva, chat: chat, drawHeart: drawHeartPx,
    // one figure off the cast sheet, for the games that borrow Em
    sprite: function(name){ return ready && castImg && CAST[name] ? {img: castImg, r: CAST[name]} : null; }};
  // with a ?do= test switch on, the deck's state is open to the console for checking
  if (DO) window.__deck = {W: W, B: B, ari: ari, kids: kids, yen: yen, car: car, gma: gma, cut: cut, GMA: GMA, callKids: function(){ return callKids(); }, ariToGma: function(){ return ariToGma(); }, yenToGma: function(){ return yenToGma(); }, gmaNews: function(){ gmaNews(); }, gmaLeva: function(){ gmaLeva(); }, gmaStroll: function(){ gmaStroll(); }, gmaHome: function(s){ gmaHome(s); }, cutCome: function(){ cutCome(); }, MEM: MEM, foodRun: function(k){ foodRun(k); }, nutty: function(k){ nuttyRun(k); }, coachEm: function(){ coachEm(); }, trio: function(){ trio(); }, swimWithMel: function(){ swimWithMel(); }, ariToYen: function(w){ return ariToYen(w); }, game: GAME, GM: function(){ return GM; }, award: award, badge: badge, witness: witness, job: workJob,
    sneak: function(){ ari.swimCool = 0; if (ari.hidden) ari.hidden = false; ariPlan(planSneak(), 'up to something'); },
    leaf: function(x, y, pool){ W.leaves.push({x: x, y: y, vx: 0, vy: 0, pool: pool || poolAt(x, y), c: '#6b8e23', k: 0, grab: 0}); },
    render: function(){ gameDirty = true; renderGame(); }, say: say, convo: convo, FISH: FISH, LEVELS: LEVELS, tryJob: tryJob, towelTag: towelTag, MY_TOWEL: MY_TOWEL};
})();
