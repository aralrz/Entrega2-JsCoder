// DATOS INICIALES, busco si hay datos guardados y los separo con "|", sino uso un arreglo vacio
var gastos = localStorage.getItem("gastos") ? localStorage.getItem("gastos").split("|") : [];
var mantenimientos = localStorage.getItem("mantenimientos") ? localStorage.getItem("mantenimientos").split("|") : [];
var cargas = localStorage.getItem("cargas") ? localStorage.getItem("cargas").split("|") : [];

//le doy las funciones a los botones principales para que abra los formularios o ventanas emergentes
document.getElementById("btn-gasto").onclick = function(){ mostrarForm("gasto"); }
document.getElementById("btn-mant").onclick = function(){ mostrarForm("mantenimiento"); }
document.getElementById("btn-carga").onclick = function(){ mostrarForm("carga"); }
document.getElementById("btn-total").onclick = function(){ verTotal(); }
/*botón Calcular Costo de Viaje abajo de todo*/ 
document.getElementById("btn-borrar-todo").onclick = function(){ borrarTodo(); }

// FUNCION PARA MOSTRAR FORMULARIO
function mostrarForm(tipo, iEditar){
  var html = "<div class='form-wrapper'>";
  html += "<div class='form-row'><label>Fecha:</label><input id='fecha' type='date'></div>";
  html += "<div class='form-row'><label>Monto ($):</label><input id='monto' type='number'></div>";
  //si es gasto o mantenimiento le pido la cotizacion del dolar
  if(tipo=="gasto" || tipo=="mantenimiento") html += "<div class='form-row'><label>Cotización dólar:</label><input id='dolar' type='number' step='0.01'></div>";

  if(tipo=="gasto"){
    html += "<div class='form-row'><label>Descripción:</label><input id='desc' type='text'></div>";
    html += "<div class='form-row'><label>Kilometraje actual:</label><input id='km' type='number'></div>";
  } else if(tipo=="mantenimiento"){ //si es mantenimiento le hago elegir la opcion
    html += "<div class='form-row'><label>Tipo:</label><select id='tipoMant'>";
    html += "<option>Service general</option><option>Cambio de aceite</option><option>Cambio de filtro</option><option>Revisión de frenos</option></select></div>";
    html += "<div class='form-row'><label>Kilometraje actual:</label><input id='km' type='number'></div>";
  } else {//si es carga de combustible
    html += "<div class='form-row'><label>Litros:</label><input id='litros' type='number'></div>";
    html += "<div class='form-row'><label>Kilometraje actual:</label><input id='km' type='number'></div>";
  }
  //boton para guardar cambios al editar  actualice un valor existente
  var botonGuardar = iEditar != undefined ? "actualizar('" + tipo + "'," + iEditar + ")" : "guardar('" + tipo + "')";
  html += "<div class='form-actions'>";
  html += "<button onclick=\"" + botonGuardar + "\">Guardar</button>";
  html += "<button onclick=\"document.getElementById('formulario-area').innerHTML=''\">Cancelar</button>";
  html += "</div></div>";

  document.getElementById("formulario-area").innerHTML = html;

  // Rellenar el formulario para editar
  if(iEditar != undefined){
    var item = (tipo=="gasto"?gastos:tipo=="mantenimiento"?mantenimientos:cargas)[iEditar].split(";");
    document.getElementById("fecha").value = item[0];
    if(tipo=="gasto"){ 
      document.getElementById("monto").value=item[1]; 
      document.getElementById("dolar").value=item[2]; 
      document.getElementById("desc").value=item[3]; 
      document.getElementById("km").value=item[4]; 
    }
    if(tipo=="mantenimiento"){
      document.getElementById("monto").value=item[1]; 
      document.getElementById("dolar").value=item[2]; 
      document.getElementById("tipoMant").value=item[3]; 
      document.getElementById("km").value=item[4]; 
    }
    if(tipo=="carga"){ 
      document.getElementById("litros").value=item[1]; 
      document.getElementById("km").value=item[2]; 
    }
  }
}

//FUNCIONES DE GUARDAR Y ACTUALIZAR 
function guardar(tipo){
  var fecha = document.getElementById("fecha").value;
  var monto = parseFloat(document.getElementById("monto").value);
  if(!fecha || (tipo!="carga" && isNaN(monto))) { 
    alert("Complete los campos"); 
    return; 
  }

  if(tipo=="gasto"){
    var dolar = parseFloat(document.getElementById("dolar").value)||1;
    var desc = document.getElementById("desc").value;
    var km = document.getElementById("km").value;
    gastos.push(fecha+";"+monto+";"+dolar+";"+desc+";"+km);
    localStorage.setItem("gastos", gastos.join("|"));
    verificarMantenimientos(km);//verifico si hace falta mantenimiento al cargar nafta
  } else if(tipo=="mantenimiento"){
    var dolar = parseFloat(document.getElementById("dolar").value)||1;
    var tipoMant = document.getElementById("tipoMant").value;
    var km = parseFloat(document.getElementById("km").value);
    var proximo = km+5000;
    mantenimientos.push(fecha+";"+monto+";"+dolar+";"+tipoMant+";"+km+";"+proximo);
    localStorage.setItem("mantenimientos", mantenimientos.join("|"));
  } else {
    var litros = parseFloat(document.getElementById("litros").value);
    var km = parseFloat(document.getElementById("km").value);
    cargas.push(fecha+";"+litros+";"+km);
    localStorage.setItem("cargas", cargas.join("|"));
    verificarMantenimientos(km);//verifico si hace falta mantenimiento al cargar nafta
  }

  document.getElementById("formulario-area").innerHTML = "";
  mostrarListas();
}

function actualizar(tipo,i){
  var fecha = document.getElementById("fecha").value;
  var monto = parseFloat(document.getElementById("monto").value);
  if(!fecha || (tipo!="carga" && isNaN(monto))) { alert("Complete los campos"); return; }

  if(tipo=="gasto"){
    var dolar = parseFloat(document.getElementById("dolar").value)||1;
    var desc = document.getElementById("desc").value;
    var km = document.getElementById("km").value;
    gastos[i]=fecha+";"+monto+";"+dolar+";"+desc+";"+km;
    localStorage.setItem("gastos", gastos.join("|"));
    verificarMantenimientos(km);//verifico si hace falta mantenimiento al cargar nafta
  } else if(tipo=="mantenimiento"){
    var dolar = parseFloat(document.getElementById("dolar").value)||1;
    var tipoMant = document.getElementById("tipoMant").value;
    var km = parseFloat(document.getElementById("km").value);
    var proximo = km+5000;
    mantenimientos[i]=fecha+";"+monto+";"+dolar+";"+tipoMant+";"+km+";"+proximo;
    localStorage.setItem("mantenimientos", mantenimientos.join("|"));
  } else {
    var litros = parseFloat(document.getElementById("litros").value);
    var km = parseFloat(document.getElementById("km").value);
    cargas[i]=fecha+";"+litros+";"+km;
    localStorage.setItem("cargas", cargas.join("|"));
    verificarMantenimientos(km);//verifico si hace falta mantenimiento al cargar nafta
  }

  document.getElementById("formulario-area").innerHTML = "";
  mostrarListas();
}

//FUNCIONES DE LISTADO, BORRADO Y TOTAL
function mostrarListas(){
  var htmlG=""; 
  for(var i=0;i<gastos.length;i++){
    var d=gastos[i].split(";");
    htmlG += "<li><span>"+d[0]+" - "+d[3]+" - $"+d[1]+" - USD "+(d[1]/d[2]).toFixed(2)+" - km:"+d[4]+"</span>";
    htmlG += "<span class='botones-item'><button onclick='mostrarForm(\"gasto\","+i+")'>Editar</button><button onclick='borrarItem(\"gasto\","+i+")'>Borrar</button></span></li>";
  }
  document.getElementById("lista-gastos").innerHTML = htmlG;

  var htmlM=""; 
  for(var i=0;i<mantenimientos.length;i++){
    var d=mantenimientos[i].split(";");
    htmlM += "<li><span>"+d[0]+" - "+d[3]+" - $"+d[1]+" - USD "+(d[1]/d[2]).toFixed(2)+" - km:"+d[4]+" - Próximo:"+d[5]+"</span>";
    htmlM += "<span class='botones-item'><button onclick='mostrarForm(\"mantenimiento\","+i+")'>Editar</button><button onclick='borrarItem(\"mantenimiento\","+i+")'>Borrar</button></span></li>";
  }
  document.getElementById("lista-mantenimientos").innerHTML = htmlM;

  var htmlC=""; 
  for(var i=0;i<cargas.length;i++){
    var d=cargas[i].split(";");
    htmlC += "<li><span>"+d[0]+" - "+d[1]+" L - km:"+d[2]+"</span>";
    htmlC += "<span class='botones-item'><button onclick='mostrarForm(\"carga\","+i+")'>Editar</button><button onclick='borrarItem(\"carga\","+i+")'>Borrar</button></span></li>";
  }
  document.getElementById("lista-cargas").innerHTML = htmlC;
}

function borrarItem(tipo,i){
  if(tipo=="gasto"){ 
    gastos.splice(i,1); 
    localStorage.setItem("gastos",gastos.join("|")); 
  }
  if(tipo=="mantenimiento"){ 
    mantenimientos.splice(i,1); 
    localStorage.setItem("mantenimientos",mantenimientos.join("|")); 
  }
  if(tipo=="carga"){ 
    cargas.splice(i,1); 
    localStorage.setItem("cargas",cargas.join("|")); 
  }
  mostrarListas();
}

function borrarTodo(){
  if(confirm("¿Borrar todo?")){//valido por las dudas
    gastos=[];
    mantenimientos=[];
    cargas=[];
    localStorage.clear();
    mostrarListas();
  }
}
//funcion para ver total invertido, no incluye nafta
//sumo por separado para saber lo gastado en dolares y en pesos
function verTotal(){
  var tPesos=0; 
  var tDolares=0;
  for(var i=0;i<gastos.length;i++){ 
    var d=gastos[i].split(";");
    tPesos+=parseFloat(d[1]); 
    tDolares+=parseFloat(d[1])/parseFloat(d[2]); 
  }
  for(var i=0;i<mantenimientos.length;i++){ 
    var d=mantenimientos[i].split(";"); 
    tPesos+=parseFloat(d[1]); 
    tDolares+=parseFloat(d[1])/parseFloat(d[2]); 
  }
  mostrarModal("Total invertido","$"+tPesos.toFixed(2)+" - USD "+tDolares.toFixed(2));
}

function verificarMantenimientos(kmActual){ //si falta menos de 100 doy aviso
  var mensajes="";
  for(var i=0;i<mantenimientos.length;i++){
    var d=mantenimientos[i].split(";");
    var faltan=parseFloat(d[5])-kmActual;
    if(faltan>0 && faltan<=100) mensajes += "Faltan "+faltan+" km para "+d[3]+"<br>";
    if(faltan<=0) mensajes += "Mantenimiento vencido: "+d[3]+"<br>";
  }
  if(mensajes!="") mostrarModal("Recordatorio de mantenimiento",mensajes);
}

function mostrarModal(titulo,mensaje){
  document.getElementById("titulo-modal").innerHTML=titulo;
  document.getElementById("mensaje-modal").innerHTML=mensaje;
  document.getElementById("alerta-modal").style.display="flex";
}

function cerrarModal(){ document.getElementById("alerta-modal").style.display="none"; }

//FORMULARIO COSTO DE VIAJE
function mostrarFormCostoViaje(){
  var html = "<div class='form-wrapper'>";
  html += "<div class='form-row'><label>Distancia (km):</label><input id='distancia' type='number'></div>";
  html += "<div class='form-row'><label>Rendimiento (km/l):</label><input id='rendimiento' type='number'></div>";
  html += "<div class='form-row'><label>Precio combustible ($/L):</label><input id='precio' type='number'></div>";
  html += "<div class='form-actions'>";
  html += "<button onclick='calcularCostoViaje()'>Calcular</button>";
  html += "<button onclick=\"document.getElementById('formulario-area').innerHTML=''\">Cancelar</button>";
  html += "</div></div>";
  document.getElementById("formulario-area").innerHTML = html;
}

function calcularCostoViaje(){
  var distancia=parseFloat(document.getElementById("distancia").value);
  var rendimiento=parseFloat(document.getElementById("rendimiento").value);
  var precio=parseFloat(document.getElementById("precio").value);
  if(isNaN(distancia)||isNaN(rendimiento)||isNaN(precio)||distancia<=0||rendimiento<=0||precio<=0){
    alert("Complete correctamente todos los campos"); return;
  }
  var litrosNecesarios=distancia/rendimiento;
  var costoTotal=litrosNecesarios*precio;
  mostrarModal("Costo estimado del viaje", `Distancia: ${distancia} km<br>Combustible necesario: ${litrosNecesarios.toFixed(2)} L<br>Costo total: $${costoTotal.toFixed(2)}`);
  document.getElementById("formulario-area").innerHTML="";
}

//mostrar las listas al cargar la pagina
mostrarListas();
