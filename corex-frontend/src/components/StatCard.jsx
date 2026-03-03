export default function StatCard({title,value,color}){
return(
<div className="bg-white rounded-2xl p-6 shadow border text-center hover:scale-105 transition">

<p className="text-gray-500">{title}</p>

<h2 className={`text-3xl font-bold ${color}`}>
{value}
</h2>

</div>
);
}

