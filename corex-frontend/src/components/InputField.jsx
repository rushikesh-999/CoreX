export default function InputField({name,value,onChange,editMode}){

return(
<input
name={name}
value={value}
onChange={onChange}
disabled={!editMode}
className={`input-modern ${!editMode && "bg-gray-100"}`}
/>
);
}
