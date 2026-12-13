// Sample the same twisted tube for WebGL and the static projection.
export function network(small=false) {
  let seed=147
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const {sin,cos,PI}=Math, n=small?144:228, m=small?6:9
  const points:number[]=[],colors:number[]=[],sizes:number[]=[],edges:number[]=[]
  const add=(x:number,y:number,z:number,size:number)=>{
    points.push(x,y,z)
    const t=Math.min(1,Math.max(0,.53+.55*x-.28*y+.18*(random()-.5)))
    colors.push(.04+.45*t*t,.06+.78*(1-t)**2,1)
    sizes.push(size)
  }
  for(let i=0;i<n;i++){
    for(let j=0;j<m;j++){
      const a=2*PI*(i+random()*.93)/n, b=2*PI*(j+random())/m+3*a
      const w=(.107+.041*cos(3*a))*(.5+.86*random())
      const radius=.59+.244*cos(3*a+.8)+w*cos(b)
      const x=radius*cos(2*a),y=radius*sin(2*a),z=.32*sin(3*a+.8)+w*sin(b)
      add(x*.97-z*.25,y*.88+z*.48,z*.85-y*.48+x*.2,random()<.038?6+random()*8:1.1+random()*2.4)
      const k=i*m+j
      edges.push(k,i*m+(j+1)%m,k,(k+m)%(n*m),k,((i+1)%n)*m+(j+1)%m)
      if(random()<.23)edges.push(k,(k+m*3)%(n*m))
    }
  }
  for(let i=0;i<(small?460:1350);i++){
    const j=Math.floor(random()*n*m),r=.07+random()**2*.64,a=2*PI*random()
    const k=sizes.length
    add(points[j*3]+r*cos(a),points[j*3+1]+r*sin(a),points[j*3+2]+r*(random()-.5),random()<.065?4+random()*5:random()*2.1+.6)
    if(i%6===0&&r<.42)edges.push(k,j,k,(j+m*3)%(n*m))
  }
  return {points,colors,sizes,edges}
}
