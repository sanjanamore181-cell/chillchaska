export default {
  devIndicators:false,
  experimental:{cpus:2},
  async rewrites(){
    return ['customize','login','signup','auth/callback','orders','chillchaska'].map(route=>({source:'/'+route,destination:'/studio/index.html'}))
  }
}
