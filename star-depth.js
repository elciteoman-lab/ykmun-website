(() => {
  'use strict';
  const canvas = document.getElementById('stars');
  const data = window.STAR_FIELD;
  if (!canvas || !data) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  // Reuse the original sky's star positions. The background image is the fallback.
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  function shader(type, source) {
    const result = gl.createShader(type);
    gl.shaderSource(result, source); gl.compileShader(result);
    if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw new Error('Star shader unavailable');
    return result;
  }
  try {
    const program = gl.createProgram();
    const vertex = shader(gl.VERTEX_SHADER, `attribute vec4 star; uniform vec2 offset; uniform vec2 scale; uniform float ratio; varying float opacity;
      void main(){float depth=.3+star.z*.7; gl_Position=vec4(star.xy*scale+offset*depth,0.,1.);gl_PointSize=(1.+star.z*2.)*ratio;opacity=star.w;}`);
    const fragment = shader(gl.FRAGMENT_SHADER, `precision mediump float; varying float opacity;
      void main(){float r=length(gl_PointCoord-.5);float a=(1.-smoothstep(.05,.5,r))*opacity;gl_FragColor=vec4(.79,.87,1.,a*.65);}`);
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const points = data.stars.map(([x,y,size,alpha]) => [x/data.w*2-1,1-y/data.h*2,Math.min(size/16,1),Math.max(.3,alpha>1?alpha/255:alpha)]).flat();
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    const attribute = gl.getAttribLocation(program, 'star');
    gl.enableVertexAttribArray(attribute); gl.vertexAttribPointer(attribute,4,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const offset = gl.getUniformLocation(program,'offset'), scale = gl.getUniformLocation(program,'scale'), ratio = gl.getUniformLocation(program,'ratio');
    let frame = 0, x = 0, y = 0, tx = 0, ty = 0, visible = true;
    function draw() {
      frame = 0;
      x += (tx-x)*.09; y += (ty-y)*.09;
      gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(offset,x,y); gl.drawArrays(gl.POINTS,0,points.length/4);
      if (Math.abs(tx-x)+Math.abs(ty-y) > .00005) wake();
    }
    function wake() { if (!frame && visible && !document.hidden && !gl.isContextLost()) frame = requestAnimationFrame(draw); }
    function resize() {
      const dpr = Math.min(devicePixelRatio,1.5);
      canvas.width = Math.round(innerWidth*dpr); canvas.height = Math.round(innerHeight*dpr);
      gl.viewport(0,0,canvas.width,canvas.height); gl.uniform1f(ratio,dpr);
      const cover = Math.max(innerWidth/data.w,innerHeight/data.h);
      gl.uniform2f(scale,data.w*cover/innerWidth,data.h*cover/innerHeight);
      wake();
    }
    window.addEventListener('pointermove', event => {
      if (reduced.matches || !fine.matches || !visible) return;
      tx=(event.clientX/innerWidth-.5)*.025; ty=-(event.clientY/innerHeight-.5)*.025; wake();
    },{passive:true});
    document.documentElement.addEventListener('pointerleave',()=>{tx=ty=0;wake();});
    reduced.addEventListener('change',()=>{if(reduced.matches){tx=ty=x=y=0;wake();}});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else wake();});
    const stage=document.querySelector('.stage');
    if(stage && 'IntersectionObserver' in window) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake();else{cancelAnimationFrame(frame);frame=0;}}).observe(stage);
    canvas.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(frame);frame=0;canvas.style.opacity='0';});
    window.addEventListener('resize',resize,{passive:true});
    resize();
  } catch { canvas.style.opacity='0'; }
})();
